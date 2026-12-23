import { getDb } from "@/lib/db";
import { isAdminAuthenticated, isSameOrigin } from "@/lib/admin-auth";
import { getBookingForWhatsApp, notifyBookingByWhatsApp } from "@/lib/whatsapp";

function maputoToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Maputo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export async function GET(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return Response.json(
      { error: "Inicia sessão para ver as marcações." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const requestedDate = new URL(request.url).searchParams.get("date") ?? maputoToday();
  if (!isValidDate(requestedDate)) {
    return Response.json({ error: "Escolhe uma data válida." }, { status: 400 });
  }

  try {
    const result = await getDb().query(
      `SELECT id, customer_name, phone, service_id, booking_date::text,
              to_char(booking_time, 'HH24:MI') AS booking_time,
              duration_minutes, status, whatsapp_opt_in, whatsapp_notified_at,
              whatsapp_notification_error, created_at
       FROM bookings
       WHERE booking_date = $1
       ORDER BY booking_time ASC, id ASC`,
      [requestedDate],
    );
    const counts = await getDb().query(
      `SELECT COUNT(*)::int AS total,
              COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
              COUNT(*) FILTER (WHERE status = 'confirmed')::int AS confirmed,
              COUNT(*) FILTER (WHERE status = 'cancelled')::int AS cancelled
       FROM bookings
       WHERE booking_date = $1`,
      [requestedDate],
    );

    return Response.json(
      { date: requestedDate, counts: counts.rows[0], bookings: result.rows },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Could not load admin bookings:", error);
    return Response.json({ error: "Não foi possível carregar as marcações." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!isSameOrigin(request)) {
    return Response.json({ error: "Pedido não autorizado." }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "A sessão expirou. Inicia sessão novamente." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Pedido inválido." }, { status: 400 });
  }

  const input = body && typeof body === "object" ? body as Record<string, unknown> : {};
  const id = typeof input.id === "string" ? input.id : "";
  const status = input.status;
  if (!/^[1-9]\d{0,18}$/.test(id) || (status !== "confirmed" && status !== "cancelled")) {
    return Response.json({ error: "Dados de marcação inválidos." }, { status: 400 });
  }

  try {
    const result = await getDb().query(
      `UPDATE bookings
       SET status = $2
       WHERE id = $1 AND status NOT IN ('cancelled', $2)
       RETURNING id::text, customer_name, phone, service_id, booking_date::text,
                 to_char(booking_time, 'HH24:MI') AS booking_time, status,
                 whatsapp_opt_in, whatsapp_notified_at`,
      [id, status],
    );
    if (result.rowCount === 0) {
      return Response.json({ error: "Marcação não encontrada ou já cancelada." }, { status: 404 });
    }

    let whatsapp: { sent: boolean; error?: string };
    try {
      whatsapp = await notifyBookingByWhatsApp(result.rows[0]);
    } catch (notificationError) {
      console.error("Booking status changed, but its WhatsApp result could not be saved:", notificationError);
      whatsapp = {
        sent: false,
        error: "A marcação foi actualizada, mas não foi possível enviar ou guardar o aviso WhatsApp.",
      };
    }

    return Response.json({ ok: true, whatsapp });
  } catch (error) {
    console.error("Could not update admin booking:", error);
    return Response.json({ error: "Não foi possível actualizar a marcação." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return Response.json({ error: "Pedido não autorizado." }, { status: 403 });
  }
  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "A sessão expirou. Inicia sessão novamente." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Pedido inválido." }, { status: 400 });
  }

  const id = body && typeof body === "object" && "id" in body && typeof body.id === "string"
    ? body.id
    : "";
  if (!/^[1-9]\d{0,18}$/.test(id)) {
    return Response.json({ error: "Identificador de marcação inválido." }, { status: 400 });
  }

  try {
    const booking = await getBookingForWhatsApp(id);
    if (!booking || booking.status === "pending") {
      return Response.json({ error: "A marcação não está pronta para notificação." }, { status: 404 });
    }

    const whatsapp = await notifyBookingByWhatsApp(booking);
    return Response.json({ ok: whatsapp.sent, whatsapp }, { status: whatsapp.sent ? 200 : 502 });
  } catch (error) {
    console.error("Could not retry WhatsApp booking notification:", error);
    return Response.json({ error: "Não foi possível tentar enviar a mensagem." }, { status: 500 });
  }
}

import { getDb } from "@/lib/db";
import { isServiceId, services } from "@/lib/services";
import type { PoolClient } from "pg";

const allowedTimes = new Set([
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:30",
  "16:00", "16:30",
]);

function maputoToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Maputo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "O pedido não está num formato válido." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "Preenche os dados do agendamento." }, { status: 400 });
  }

  const input = body as Record<string, unknown>;
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const phone = typeof input.phone === "string" ? input.phone.trim() : "";
  const serviceId = input.serviceId;
  const date = typeof input.date === "string" ? input.date : "";
  const time = typeof input.time === "string" ? input.time : "";
  let phoneDigits = phone.replace(/\D/g, "");

  if (name.length < 2 || name.length > 80) {
    return Response.json({ error: "Indica o teu nome (entre 2 e 80 caracteres)." }, { status: 400 });
  }
  if (phoneDigits.length < 9 || phoneDigits.length > 15) {
    return Response.json({ error: "Indica um número de telemóvel válido." }, { status: 400 });
  }
  if (phoneDigits.startsWith("00")) phoneDigits = phoneDigits.slice(2);
  if (phoneDigits.length === 9) phoneDigits = `258${phoneDigits}`;
  if (phoneDigits.length < 9 || phoneDigits.length > 15) {
    return Response.json({ error: "Indica um número de WhatsApp com indicativo do país." }, { status: 400 });
  }
  if (input.whatsappConsent !== "true") {
    return Response.json(
      { error: "Autoriza as mensagens de actualização pelo WhatsApp para concluir a marcação." },
      { status: 400 },
    );
  }
  if (!isServiceId(serviceId)) {
    return Response.json({ error: "Escolhe um dos serviços disponíveis." }, { status: 400 });
  }
  const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00.000Z`) : null;
  if (
    !parsedDate ||
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date ||
    date < maputoToday()
  ) {
    return Response.json({ error: "Escolhe uma data válida a partir de hoje." }, { status: 400 });
  }
  if (!allowedTimes.has(time)) {
    return Response.json({ error: "Escolhe um horário disponível na lista." }, { status: 400 });
  }

  if (!process.env.DATABASE_URL) {
    return Response.json(
      { error: "As reservas online ainda não estão ativadas. Marca diretamente pelo WhatsApp." },
      { status: 503 },
    );
  }

  const service = services.find((item) => item.id === serviceId);
  if (!service) {
    return Response.json({ error: "Escolhe um dos serviços disponíveis." }, { status: 400 });
  }

  let client: PoolClient | null = null;
  try {
    client = await getDb().connect();
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [date]);

    const overlappingBooking = await client.query(
      `SELECT 1
       FROM bookings
       WHERE booking_date = $1
         AND status <> 'cancelled'
         AND booking_time < $2::time + ($3 * interval '1 minute')
         AND booking_time + (duration_minutes * interval '1 minute') > $4::time
       LIMIT 1`,
      [date, time, service.durationMinutes, time],
    );

    if (overlappingBooking.rowCount) {
      await client.query("ROLLBACK");
      return Response.json(
        { error: "Esse horário coincide com outra marcação. Escolhe outro, por favor." },
        { status: 409 },
      );
    }

    await client.query(
      `INSERT INTO bookings
         (customer_name, phone, service_id, booking_date, booking_time, duration_minutes, whatsapp_opt_in)
       VALUES ($1, $2, $3, $4, $5, $6, TRUE)`,
      [name, phoneDigits, serviceId, date, time, service.durationMinutes],
    );
    await client.query("COMMIT");
    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    if (client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Could not roll back barber booking transaction:", rollbackError);
      }
    }

    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
      return Response.json(
        { error: "Esse horário acabou de ser reservado. Escolhe outro, por favor." },
        { status: 409 },
      );
    }

    console.error("Could not save barber booking:", error);
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error.code === "42703" || error.code === "42P01")
    ) {
      return Response.json(
        { error: "A base de dados precisa da actualização mais recente. Executa db/schema.sql no Layerbase e tenta novamente." },
        { status: 503 },
      );
    }

    return Response.json(
      { error: "Não foi possível guardar a reserva. Tenta novamente ou fala com o Charles." },
      { status: 500 },
    );
  } finally {
    client?.release();
  }
}

import { getDb } from "@/lib/db";

type BookingNotification = {
  id: string;
  customer_name: string;
  phone: string;
  service_id: string;
  booking_date: string;
  booking_time: string;
  status: "pending" | "confirmed" | "cancelled";
  whatsapp_opt_in: boolean;
  whatsapp_notified_at: string | null;
};

type WhatsAppResult = { sent: true } | { sent: false; error: string };

const serviceNames: Record<string, string> = {
  corte: "Corte à tua medida",
  "corte-barba": "Corte e barba",
  barba: "Barba com atitude",
};

function getWhatsAppConfig() {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const version = process.env.WHATSAPP_API_VERSION ?? "v26.0";
  const language = process.env.WHATSAPP_TEMPLATE_LANGUAGE ?? "pt_PT";
  const confirmedTemplate = process.env.WHATSAPP_TEMPLATE_CONFIRMED;
  const cancelledTemplate = process.env.WHATSAPP_TEMPLATE_CANCELLED;

  if (
    !token ||
    !/^\d+$/.test(phoneNumberId ?? "") ||
    !/^v\d+\.\d+$/.test(version) ||
    !/^[a-z]{2}_[A-Z]{2}$/.test(language) ||
    !/^[a-z0-9_]{1,128}$/.test(confirmedTemplate ?? "") ||
    !/^[a-z0-9_]{1,128}$/.test(cancelledTemplate ?? "")
  ) {
    return null;
  }

  return { token, phoneNumberId, version, language, confirmedTemplate, cancelledTemplate };
}

function formatBookingDate(date: string) {
  return new Intl.DateTimeFormat("pt-MZ", {
    dateStyle: "long",
    timeZone: "Africa/Maputo",
  }).format(new Date(`${date}T12:00:00+02:00`));
}

async function saveNotificationResult(bookingId: string, result: WhatsAppResult) {
  await getDb().query(
    `UPDATE bookings
     SET whatsapp_notified_at = CASE WHEN $2 THEN NOW() ELSE whatsapp_notified_at END,
         whatsapp_notification_error = $3
     WHERE id = $1`,
    [bookingId, result.sent, result.sent ? null : result.error],
  );
}

export async function notifyBookingByWhatsApp(
  booking: BookingNotification,
): Promise<WhatsAppResult> {
  if (booking.status === "pending") {
    return { sent: false, error: "Só é possível notificar marcações confirmadas ou canceladas." };
  }
  if (booking.whatsapp_notified_at) {
    return { sent: false, error: "Esta marcação já tem uma mensagem aceite pela Meta." };
  }
  if (!booking.whatsapp_opt_in) {
    const result = { sent: false, error: "O cliente não autorizou notificações pelo WhatsApp." } as const;
    await saveNotificationResult(booking.id, result);
    return result;
  }

  const config = getWhatsAppConfig();
  if (!config) {
    const result = {
      sent: false,
      error: "Configura a WhatsApp Cloud API e os modelos aprovados nas variáveis do servidor.",
    } as const;
    await saveNotificationResult(booking.id, result);
    return result;
  }

  const template =
    booking.status === "confirmed" ? config.confirmedTemplate : config.cancelledTemplate;
  const date = formatBookingDate(booking.booking_date);
  const customerPhone = booking.phone.replace(/\D/g, "");
  const params = [
    booking.customer_name,
    serviceNames[booking.service_id] ?? booking.service_id,
    date,
    booking.booking_time,
  ];

  let result: WhatsAppResult;
  try {
    const response = await fetch(
      `https://graph.facebook.com/${config.version}/${config.phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${config.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: customerPhone,
          type: "template",
          template: {
            name: template,
            language: { code: config.language },
            components: [
              {
                type: "body",
                parameters: params.map((text) => ({ type: "text", text })),
              },
            ],
          },
        }),
        signal: AbortSignal.timeout(10_000),
      },
    );

    if (!response.ok) {
      console.error("WhatsApp Cloud API rejected booking notification:", response.status);
      result = {
        sent: false,
        error: "A Meta não aceitou a mensagem. Confirma o token, o número e o modelo aprovado.",
      };
    } else {
      result = { sent: true };
    }
  } catch (error) {
    console.error("Could not reach WhatsApp Cloud API:", error);
    result = {
      sent: false,
      error: "Não foi possível contactar a WhatsApp Cloud API. Tenta enviar novamente.",
    };
  }

  try {
    await saveNotificationResult(booking.id, result);
  } catch (error) {
    console.error("Could not save WhatsApp notification result:", error);
    if (result.sent) {
      return {
        sent: false,
        error: "A mensagem foi aceite pela Meta, mas não foi possível guardar o resultado. Confirma antes de reenviar.",
      };
    }
  }

  return result;
}

export async function getBookingForWhatsApp(bookingId: string) {
  const result = await getDb().query<BookingNotification>(
    `SELECT id::text, customer_name, phone, service_id, booking_date::text,
            to_char(booking_time, 'HH24:MI') AS booking_time,
            status, whatsapp_opt_in, whatsapp_notified_at
     FROM bookings
     WHERE id = $1`,
    [bookingId],
  );
  return result.rows[0] ?? null;
}

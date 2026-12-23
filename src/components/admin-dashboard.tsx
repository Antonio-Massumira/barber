"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";

type Booking = {
  id: string;
  customer_name: string;
  phone: string;
  service_id: string;
  booking_date: string;
  booking_time: string;
  duration_minutes: number;
  status: "pending" | "confirmed" | "cancelled";
  whatsapp_opt_in: boolean;
  whatsapp_notified_at: string | null;
  whatsapp_notification_error: string | null;
};

type BookingData = {
  counts: { total: number; pending: number; confirmed: number; cancelled: number };
  bookings: Booking[];
};

const serviceNames: Record<string, string> = {
  corte: "Corte à tua medida",
  "corte-barba": "Corte + barba",
  barba: "Barba com atitude",
};

const statusNames: Record<Booking["status"], string> = {
  pending: "Pendente",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
};

function maputoToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Maputo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function prettyDate(date: string) {
  return new Intl.DateTimeFormat("pt-MZ", {
    dateStyle: "full",
    timeZone: "Africa/Maputo",
  }).format(new Date(`${date}T12:00:00+02:00`));
}

export default function AdminDashboard() {
  const [date, setDate] = useState("");
  const [data, setData] = useState<BookingData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState("");
  const [notificationWorkingId, setNotificationWorkingId] = useState("");
  const [notificationMessages, setNotificationMessages] = useState<Record<string, string>>({});

  const loadBookings = useCallback(async (selectedDate: string) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/bookings?date=${encodeURIComponent(selectedDate)}`, {
        cache: "no-store",
      });
      const result = await response.json();
      if (response.status === 401) {
        window.location.assign("/admin/login");
        return;
      }
      if (!response.ok) {
        setError(result.error ?? "Não foi possível carregar as marcações.");
        return;
      }
      setData(result);
    } catch {
      setError("Sem ligação. Tenta actualizar a página.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const today = maputoToday();
    setDate(today);
    void loadBookings(today);
  }, [loadBookings]);

  async function changeStatus(booking: Booking, status: "confirmed" | "cancelled") {
    if (status === "cancelled" && !window.confirm(`Cancelar a marcação de ${booking.customer_name}?`)) {
      return;
    }

    setWorkingId(booking.id);
    setError("");
    try {
      const response = await fetch("/api/admin/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: booking.id, status }),
      });
      const result = await response.json();
      if (response.status === 401) {
        window.location.assign("/admin/login");
        return;
      }
      if (!response.ok) {
        setError(result.error ?? "Não foi possível actualizar a marcação.");
        return;
      }
      if (result.whatsapp) {
        setNotificationMessages((current) => ({
          ...current,
          [booking.id]: result.whatsapp.sent
            ? "Mensagem aceite pela WhatsApp Cloud API."
            : result.whatsapp.error,
        }));
      }
      await loadBookings(date);
    } catch {
      setError("Sem ligação. Tenta novamente.");
    } finally {
      setWorkingId("");
    }
  }

  async function retryNotification(booking: Booking) {
    setNotificationWorkingId(booking.id);
    setNotificationMessages((current) => ({ ...current, [booking.id]: "" }));
    try {
      const response = await fetch("/api/admin/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: booking.id }),
      });
      const result = await response.json();
      if (response.status === 401) {
        window.location.assign("/admin/login");
        return;
      }
      if (result.whatsapp) {
        setNotificationMessages((current) => ({
          ...current,
          [booking.id]: result.whatsapp.sent
            ? "Mensagem aceite pela WhatsApp Cloud API."
            : result.whatsapp.error,
        }));
        await loadBookings(date);
      } else if (!response.ok) {
        setNotificationMessages((current) => ({
          ...current,
          [booking.id]: result.error ?? "Não foi possível enviar a mensagem.",
        }));
      }
    } catch {
      setNotificationMessages((current) => ({
        ...current,
        [booking.id]: "Sem ligação. Tenta novamente.",
      }));
    } finally {
      setNotificationWorkingId("");
    }
  }

  async function logout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    window.location.assign("/admin/login");
  }

  return (
    <main className="admin-page">
      <header className="admin-header">
        <a aria-label="Charles Barber Studio" className="brand" href="/">
          <Image alt="" className="brand-mark" height={42} src="/logo.png" unoptimized width={42} />
          <span>CHARLES<small>BARBER STUDIO · ADMIN</small></span>
        </a>
        <button className="admin-logout" onClick={logout} type="button">Terminar sessão ↗</button>
      </header>

      <section aria-labelledby="admin-title" className="admin-content">
        <div className="admin-title-row">
          <div>
            <p className="eyebrow"><span /> GESTÃO DO STUDIO</p>
            <h1 id="admin-title">Marcações<span>.</span></h1>
            <p className="admin-date-label">{date ? prettyDate(date) : "A carregar data..."}</p>
          </div>
          <label className="admin-date-picker">
            Ver outro dia
            <input
              max="9999-12-31"
              onChange={(event) => {
                setDate(event.target.value);
                void loadBookings(event.target.value);
              }}
              type="date"
              value={date}
            />
          </label>
        </div>

        <div aria-label="Resumo das marcações para o dia" className="admin-stats">
          <article className="admin-stat admin-stat-total"><span>TOTAL DO DIA</span><strong>{data?.counts.total ?? "—"}</strong></article>
          <article className="admin-stat"><span>PENDENTES</span><strong>{data?.counts.pending ?? "—"}</strong></article>
          <article className="admin-stat"><span>CONFIRMADAS</span><strong>{data?.counts.confirmed ?? "—"}</strong></article>
          <article className="admin-stat"><span>CANCELADAS</span><strong>{data?.counts.cancelled ?? "—"}</strong></article>
        </div>

        <div className="admin-list-heading">
          <h2>Agenda do dia</h2>
          <button className="admin-refresh" disabled={loading || !date} onClick={() => void loadBookings(date)} type="button">
            {loading ? "A actualizar..." : "Actualizar ↻"}
          </button>
        </div>

        {error && <p aria-live="polite" className="admin-error admin-page-error" role="alert">{error}</p>}
        {!error && loading && <p className="admin-empty">A carregar as marcações...</p>}
        {!error && !loading && data?.bookings.length === 0 && (
          <p className="admin-empty">Ainda não há marcações para este dia.</p>
        )}
        {!loading && data && data.bookings.length > 0 && (
          <div className="admin-booking-list">
            {data.bookings.map((booking) => (
              <article className={`admin-booking admin-booking-${booking.status}`} key={booking.id}>
                <div className="admin-booking-time">
                  <strong>{booking.booking_time}</strong>
                  <span>{booking.duration_minutes} min</span>
                </div>
                <div className="admin-booking-customer">
                  <h3>{booking.customer_name}</h3>
                  <a href={`https://wa.me/${booking.phone.replace(/\D/g, "")}`} rel="noreferrer" target="_blank">
                    {booking.phone} ↗
                  </a>
                </div>
                <div className="admin-booking-service">
                  <span>{serviceNames[booking.service_id] ?? booking.service_id}</span>
                  <span className={`admin-status status-${booking.status}`}>{statusNames[booking.status]}</span>
                </div>
                <div className="admin-booking-actions">
                  {booking.status === "pending" && (
                    <button
                      disabled={workingId === booking.id}
                      onClick={() => void changeStatus(booking, "confirmed")}
                      type="button"
                    >
                      Confirmar
                    </button>
                  )}
                  {booking.status !== "cancelled" && (
                    <button
                      className="admin-cancel-button"
                      disabled={workingId === booking.id}
                      onClick={() => void changeStatus(booking, "cancelled")}
                      type="button"
                    >
                      Cancelar
                    </button>
                  )}
                </div>
                {(notificationMessages[booking.id] || booking.whatsapp_notification_error || booking.whatsapp_notified_at) && (
                  <div
                    aria-live="polite"
                    className={`admin-whatsapp-result${
                      notificationMessages[booking.id]
                        ? notificationMessages[booking.id].startsWith("Mensagem aceite") ? "" : " failed"
                        : booking.whatsapp_notification_error ? " failed" : ""
                    }`}
                  >
                    {notificationMessages[booking.id] ||
                      (booking.whatsapp_notification_error
                        ? booking.whatsapp_notification_error
                        : "Mensagem aceite pela WhatsApp Cloud API.")}
                    {booking.whatsapp_opt_in &&
                      !booking.whatsapp_notified_at &&
                      booking.status !== "pending" && (
                        <button
                          disabled={notificationWorkingId === booking.id}
                          onClick={() => void retryNotification(booking)}
                          type="button"
                        >
                          {notificationWorkingId === booking.id ? "A enviar..." : "Tentar enviar novamente"}
                        </button>
                      )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
      <footer className="admin-footer">CHARLES BARBER STUDIO · PAINEL PRIVADO</footer>
    </main>
  );
}

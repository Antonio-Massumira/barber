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
};

type BookingData = {
  counts: { total: number; pending: number; confirmed: number; cancelled: number };
  bookings: Booking[];
};

type WhatsAppDraft = { url: string; message: string };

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
  const [whatsappDrafts, setWhatsappDrafts] = useState<Record<string, WhatsAppDraft>>({});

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

  function prepareWhatsAppMessage(booking: Booking, status: "confirmed" | "cancelled") {
    const service = serviceNames[booking.service_id] ?? booking.service_id;
    const message = status === "confirmed"
      ? `Olá ${booking.customer_name}! A tua marcação de ${service} está confirmada para ${prettyDate(booking.booking_date)} às ${booking.booking_time}. Até já! — Charles Barber Studio.`
      : `Olá ${booking.customer_name}, a tua marcação de ${service} para ${prettyDate(booking.booking_date)} às ${booking.booking_time} foi cancelada. Posso sugerir-te outra hora para remarcar ou, se preferires cancelar mesmo, diz-me por aqui. — Charles Barber Studio.`;
    const url = `https://wa.me/${booking.phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
    setWhatsappDrafts((current) => ({ ...current, [booking.id]: { url, message } }));
  }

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
      if (booking.whatsapp_opt_in) {
        prepareWhatsAppMessage(booking, status);
      }
      await loadBookings(date);
      if (!booking.whatsapp_opt_in) {
        setError("A marcação foi actualizada, mas este cliente não autorizou mensagens pelo WhatsApp.");
      }
    } catch {
      setError("Sem ligação. Tenta novamente.");
    } finally {
      setWorkingId("");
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
            {data.bookings.map((booking) => {
              const completedStatus =
                booking.status === "confirmed" || booking.status === "cancelled"
                  ? booking.status
                  : null;
              return (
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
                  {completedStatus && booking.whatsapp_opt_in && (
                    <button
                      className="admin-cancel-button"
                      onClick={() => prepareWhatsAppMessage(booking, completedStatus)}
                      type="button"
                    >
                      Preparar WhatsApp
                    </button>
                  )}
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
                {whatsappDrafts[booking.id] && (
                  <div aria-live="polite" className="admin-whatsapp-result">
                    <p>{whatsappDrafts[booking.id].message}</p>
                    <a href={whatsappDrafts[booking.id].url} rel="noreferrer" target="_blank">
                      Abrir WhatsApp com mensagem pronta ↗
                    </a>
                  </div>
                )}
              </article>
              );
            })}
          </div>
        )}
      </section>
      <footer className="admin-footer">CHARLES BARBER STUDIO · PAINEL PRIVADO</footer>
    </main>
  );
}

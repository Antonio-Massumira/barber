"use client";

import { FormEvent, useState } from "react";
import { services } from "@/lib/services";

const timeSlots = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"];

function getLocalDate() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

export default function BookingForm() {
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (!response.ok) {
        setStatus({ type: "error", message: result.error ?? "Não foi possível enviar o pedido." });
        return;
      }

      form.reset();
      setStatus({ type: "success", message: "Pedido enviado! O Charles vai confirmar o teu horário." });
    } catch {
      setStatus({ type: "error", message: "Sem ligação neste momento. Tenta pelo WhatsApp." });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="booking-form" onSubmit={handleSubmit}>
      <div className="form-heading">
        <span>01 — 04</span>
        <p>PREENCHE OS TEUS DADOS</p>
      </div>
      <label>
        O teu nome
        <input autoComplete="name" maxLength={80} name="name" placeholder="Como te chamamos?" required />
      </label>
      <label>
        Telemóvel / WhatsApp
        <input autoComplete="tel" inputMode="tel" maxLength={24} name="phone" placeholder="+258 8X XXX XXXX" required />
      </label>
      <label>
        Serviço
        <select defaultValue="" name="serviceId" required>
          <option disabled value="">Escolhe o teu corte</option>
          {services.map((service) => (
            <option key={service.id} value={service.id}>{service.name} — {service.price} MT</option>
          ))}
        </select>
      </label>
      <div className="form-row">
        <label>
          Dia
          <input min="" name="date" onFocus={(event) => { event.currentTarget.min = getLocalDate(); }} required type="date" />
        </label>
        <label>
          Hora
          <select defaultValue="" name="time" required>
            <option disabled value="">Escolhe</option>
            {timeSlots.map((time) => <option key={time} value={time}>{time}</option>)}
          </select>
        </label>
      </div>
      <label className="whatsapp-consent">
        <input name="whatsappConsent" required type="checkbox" value="true" />
        <span>Aceito receber actualizações desta marcação pelo WhatsApp.</span>
      </label>
      {status && (
        <p aria-live="polite" className={`form-message ${status.type}`} role={status.type === "error" ? "alert" : "status"}>
          {status.message}
        </p>
      )}
      <button className="button button-primary form-submit" disabled={isSubmitting} type="submit">
        {isSubmitting ? "A enviar..." : "Pedir este horário"} <span aria-hidden="true">↗</span>
      </button>
      <p className="form-terms">O horário só fica confirmado depois de receberes a confirmação do Charles.</p>
    </form>
  );
}

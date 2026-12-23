"use client";

import { FormEvent, useState } from "react";

export default function AdminLogin() {
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: formData.get("password") }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Não foi possível iniciar sessão.");
        return;
      }
      window.location.assign("/admin");
    } catch {
      setError("Sem ligação. Tenta novamente.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="admin-login-page">
      <a className="admin-back-link" href="/">← Voltar ao site</a>
      <section aria-labelledby="admin-login-title" className="admin-login-card">
        <span className="admin-kicker">CHARLES BARBER STUDIO</span>
        <h1 id="admin-login-title">Área do Charles</h1>
        <p>Entra para gerir as marcações do studio.</p>
        <form onSubmit={submit}>
          <label htmlFor="admin-password">Palavra-passe</label>
          <input
            autoComplete="current-password"
            autoFocus
            id="admin-password"
            maxLength={256}
            name="password"
            required
            type="password"
          />
          {error && <p aria-live="polite" className="admin-error" role="alert">{error}</p>}
          <button className="button button-primary" disabled={isSubmitting} type="submit">
            {isSubmitting ? "A verificar..." : "Entrar"} <span aria-hidden="true">↗</span>
          </button>
        </form>
      </section>
    </main>
  );
}

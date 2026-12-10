"use client";

import { useActionState, useState } from "react";
import { sendContact, type ContactState } from "@/app/contact-actions";
import styles from "./claro.module.css";

const initial: ContactState = { status: "idle" };

export function ContactForm() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(sendContact, initial);
  return (
    <>
      <button type="button" className={`${styles.pill} ${styles.pillGhost}`} aria-expanded={open} aria-controls="contacto-correo" onClick={() => setOpen(!open)}>
        Escríbenos por correo
      </button>
      <div id="contacto-correo" hidden={!open} className="w-full pt-4">
        {state.status === "sent" ? (
          <p role="status" className="font-semibold">¡Mensaje enviado! Te responderemos lo antes posible.</p>
        ) : (
          <form action={action} className="grid gap-4">
            <label className="grid gap-1 font-semibold">Nombre
              <input name="name" required maxLength={100} autoComplete="name" className="w-full rounded-lg border border-black/25 bg-white px-4 py-3 font-normal text-black" />
            </label>
            <label className="grid gap-1 font-semibold">Correo electrónico
              <input name="email" type="email" required maxLength={254} autoComplete="email" className="w-full rounded-lg border border-black/25 bg-white px-4 py-3 font-normal text-black" />
            </label>
            <label className="grid gap-1 font-semibold">Mensaje
              <textarea name="message" required maxLength={5000} rows={5} className="w-full resize-y rounded-lg border border-black/25 bg-white px-4 py-3 font-normal text-black" />
            </label>
            <div className="hidden" aria-hidden="true"><label>Web<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
            {state.status === "error" && <p role="alert" className="text-red-700">{state.message}</p>}
            <button type="submit" disabled={pending} className={`${styles.pill} ${styles.pillSolid} w-fit disabled:opacity-60`}>{pending ? "Enviando…" : "Enviar mensaje"}</button>
          </form>
        )}
      </div>
    </>
  );
}

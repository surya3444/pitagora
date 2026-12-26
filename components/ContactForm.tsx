"use client";

import { useState } from "react";
import type { Dict, Lang } from "@/locales";

type Form = Dict["contact"]["form"];
type Field = keyof Form["errors"];
type Props = { t: Form; partners: (readonly [string, string])[]; privacy: string; email: string; lang: Lang };

/** Moves focus to the confirmation as soon as it exists, so screen readers announce it. */
const focus = (el: HTMLElement | null) => el?.focus();

export function ContactForm({ t, partners, privacy, email, lang }: Props) {
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  async function submit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const invalid = [...form.querySelectorAll<HTMLInputElement>("[name]")].filter((el) => !el.checkValidity() || !el.value.trim());
    setErrors(Object.fromEntries(invalid.map((el) => [el.name, t.errors[el.name as Field]])));
    if (invalid[0]) return invalid[0].focus();

    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), lang }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState("sent");
    } catch {
      setState("failed");
    }
  }

  if (state === "sent")
    return (
      <div className="border-l-[1.25rem] border-green py-6 pl-8">
        <h3 ref={focus} tabIndex={-1} className="text-name outline-none">{t.successTitle}</h3>
        <p className="mt-4 text-xl">{t.successText}</p>
      </div>
    );

  const bind = (name: Field) => ({
    id: name,
    name,
    required: true,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    onChange: () => errors[name] && setErrors({ ...errors, [name]: undefined }),
  });
  const error = (name: Field) => errors[name] && <p id={`${name}-error`} className="mt-1.5 font-semibold text-error">{errors[name]}</p>;
  const label = (name: Exclude<Field, "consent">) => <label htmlFor={name} className="mb-1.5 block font-semibold text-ink">{t[name]}</label>;

  return (
    <form noValidate onSubmit={submit} className="grid gap-x-6 gap-y-6 sm:grid-cols-2">
      <div>{label("name")}<input {...bind("name")} className="field" autoComplete="name" maxLength={120} />{error("name")}</div>
      <div>{label("email")}<input {...bind("email")} className="field" type="email" autoComplete="email" maxLength={200} />{error("email")}</div>
      <div>{label("organisation")}<input {...bind("organisation")} className="field" autoComplete="organization" maxLength={160} />{error("organisation")}</div>
      <div>{label("country")}<input {...bind("country")} className="field" autoComplete="country-name" maxLength={80} />{error("country")}</div>
      <div className="sm:col-span-2">
        {label("partner")}
        <select {...bind("partner")} className="field h-13" defaultValue="">
          <option value="" disabled>{t.choose}</option>
          {partners.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
        </select>
        {error("partner")}
      </div>
      <div className="sm:col-span-2">{label("message")}<textarea {...bind("message")} className="field" rows={5} maxLength={4000} />{error("message")}</div>
      <div className="sm:col-span-2">
        <div className="flex gap-3">
          <input {...bind("consent")} type="checkbox" className="mt-0.5 size-6 shrink-0 accent-deep" />
          <label htmlFor="consent">{t.consentBefore}<a className="link" href={privacy} target="_blank">{t.consentLink}</a>{t.consentAfter}</label>
        </div>
        {error("consent")}
      </div>
      <div className="sm:col-span-2">
        <button className="tile-button" disabled={state === "sending"}>{state === "sending" ? t.sending : t.submit}</button>
        <div role="alert" className="mt-6">
          {state === "failed" && (
            <p className="font-semibold text-error">{t.failure} <a className="underline" href={`mailto:${email}`}>{email}</a>.</p>
          )}
        </div>
      </div>
    </form>
  );
}

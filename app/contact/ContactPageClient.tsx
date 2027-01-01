"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, ChevronDown, LoaderCircle } from "lucide-react";
import { inquiryTypes, looksLikeEmail, normalizePhone } from "@/lib/contact";
import { trackInteraction } from "@/lib/analytics";
import type { Messages } from "@/lib/i18n";

type FormProps = { t: Messages["contactPage"]; message?: string; category?: string };
type Errors = Record<string, string>;
type FieldEvent = FormEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;
type InquiryField = {
  name: string;
  label: string;
  hint?: string;
  type?: "email" | "tel";
  autoComplete?: string;
  optional?: boolean;
};

export default function InquiryForm({ t, message = "", category = "" }: FormProps) {
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const confirmation = useRef<HTMLHeadingElement>(null);
  const started = useRef(false);

  function onStart() {
    if (started.current) return;
    started.current = true;
    trackInteraction({ name: "quote_start" });
  }

  const messageField = { name: "message", label: t.message, hint: t.messageHint };
  const fields: InquiryField[] = [
    { name: "name", label: t.name, hint: t.nameHint, autoComplete: "name" },
    { name: "phone", label: t.phone, hint: t.phoneHint, autoComplete: "tel", type: "tel" },
    { name: "email", label: t.email, hint: t.emailHint, autoComplete: "email", type: "email" },
    { name: "location", label: t.city, hint: t.cityHint, autoComplete: "address-level2" },
    { name: "inquiryType", label: t.topic, optional: true },
    { name: "company", label: t.company, hint: t.companyHint, autoComplete: "organization", optional: true },
  ];
  // Show the editable request first when arriving from a product or service.
  if (message) fields.unshift(messageField);
  else fields.push(messageField);

  useEffect(() => {
    if (sent) confirmation.current?.focus();
  }, [sent]);

  function validate(name: string, value: string) {
    if (!value.trim()) return t.required;
    if (name === "phone" && !normalizePhone(value)) return t.invalidPhone;
    if (name === "email" && !looksLikeEmail(value)) return t.invalidEmail;
    return "";
  }

  function checkField(name: string, value: string) {
    const error = validate(name, value);
    setErrors(previous => ({ ...previous, [name]: error }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const invalid: Errors = {};
    setFailure("");
    for (const { name, optional } of fields) {
      if (optional) continue;
      const error = validate(name, String(data.get(name) ?? ""));
      if (error) invalid[name] = error;
    }
    setErrors(invalid);
    const first = Object.keys(invalid)[0];
    if (first) {
      form.querySelector<HTMLElement>("#sales-" + first)?.focus();
      return;
    }

    setSending(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(data), service: data.get("inquiryType") }),
      });
      if (response.ok) {
        setSent(true);
        started.current = false;
        trackInteraction({ name: "generate_lead", source: "contact_form" });
      } else setFailure(response.status === 429 ? t.limit : t.failed);
    } catch {
      setFailure(t.failed);
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="quote" tabIndex={-1} className="sales-panel quote-panel">
      {sent ? (
        <div className="quote-confirmation">
          <CheckCircle2 size={48} aria-hidden />
          <h2 ref={confirmation} tabIndex={-1}>{t.sent}</h2>
          <p role="status">{t.thanks}</p>
          <button className="energy-outline" type="button" onClick={() => setSent(false)}>{t.another}</button>
        </div>
      ) : (
        <>
          <h2>{t.quote}</h2>
          <form className="sales-form" onSubmit={submit} onChange={onStart} noValidate aria-busy={sending}>
            <fieldset disabled={sending}>
              {fields.map(({ name, label, hint, type, optional, autoComplete }) => {
                const id = "sales-" + name;
                const control = {
                  id, name, required: !optional, placeholder: hint,
                  "aria-invalid": !!errors[name],
                  "aria-describedby": errors[name] ? id + "-error" : undefined,
                  onBlur: (e: FieldEvent) => {
                    if (!optional) checkField(name, e.currentTarget.value);
                  },
                  onChange: (e: FieldEvent) => {
                    if (errors[name]) checkField(name, e.currentTarget.value);
                  },
                };
                return (
                  <div key={name} className={name === "message" ? "quote-message" : undefined}>
                    <label htmlFor={id}>{label}{optional && <span> ({t.optional})</span>}</label>
                    {name === "message" ? (
                      <textarea {...control} rows={3} defaultValue={message} />
                    ) : name === "inquiryType" ? (
                      <div className="quote-topic">
                        <select {...control} defaultValue={inquiryTypes[category as keyof typeof inquiryTypes] ?? ""}>
                          <option value="">{t.select}</option>
                          {Object.entries(inquiryTypes).map(([key, value]) => (
                            <option key={key} value={value}>{t.topics[key as keyof typeof t.topics]}</option>
                          ))}
                        </select>
                        <ChevronDown size={17} aria-hidden />
                      </div>
                    ) : (
                      <input {...control} type={type ?? "text"} autoComplete={autoComplete} />
                    )}
                    {errors[name] && <p className="quote-error" id={id + "-error"}>{errors[name]}</p>}
                  </div>
                );
              })}
            </fieldset>
            {failure && <p className="quote-error" role="alert">{failure}</p>}
            <button type="submit" disabled={sending}>
              {sending ? <>{t.sending}<LoaderCircle className="animate-spin" size={18} aria-hidden /></>
                : <>{t.submit}<ArrowRight size={18} aria-hidden /></>}
            </button>
          </form>
        </>
      )}
    </section>
  );
}

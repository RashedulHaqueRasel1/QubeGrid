"use client";
import { useState, type FormEvent } from "react";
import { ChevronDown } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { focusFirstError, FormField, isEmail, PageHead } from "../parts";

const BLANK_FORM = { name: "", email: "", message: "" };
type Key = keyof typeof BLANK_FORM;
type Errors = Partial<Record<Key, string>>;

export function ContactPage() {
  const { contact } = useTheme().settings;
  const [form, setForm] = useState(BLANK_FORM);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  const set = (key: Key) => (value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  // There is no backend, so a valid message only shows the confirmation. Post `form` to your API here.
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: Errors = {};
    if (!form.name.trim()) next.name = "Enter your name.";
    if (!isEmail(form.email)) next.email = "Enter an email address like name@example.com.";
    if (form.message.trim().length < 10) next.message = "Write at least 10 characters so we know how to help.";
    setErrors(next);
    if (Object.keys(next).length > 0) {
      focusFirstError(e.currentTarget);
      return;
    }
    setSent(true);
    setForm(BLANK_FORM);
  };

  const rows = [
    { label: "Email", value: contact.email, href: `mailto:${contact.email.trim()}` },
    { label: "Phone", value: contact.phone, href: `tel:${contact.phone.replace(/[^\d+]/g, "")}` },
    { label: "Address", value: contact.address },
    { label: "Opening hours", value: contact.hours },
  ].filter((r) => r.value.trim());

  return (
    <>
      <PageHead title={contact.heading} text={contact.description} />
      <div className="sf-wrap grid gap-12 pb-16 @4xl:grid-cols-[1fr_1.4fr] @4xl:gap-20 @4xl:pb-20">
        <dl className="space-y-6">
          {rows.map((r) => (
            <div key={r.label}>
              <dt className="text-sm text-(--muted)">{r.label}</dt>
              <dd className="mt-0.5 text-lg font-semibold break-words">
                {r.href ? (
                  <a href={r.href} className="sf-link">
                    {r.value}
                  </a>
                ) : (
                  r.value
                )}
              </dd>
            </div>
          ))}
        </dl>

        <section className="rounded-(--radius-card) border border-(--line) bg-(--surface) p-5 @4xl:p-8">
          <h2 className="text-xl font-bold">{contact.formHeading}</h2>
          {sent ? (
            <div role="status" className="mt-4">
              <p className="text-lg">{contact.successText}</p>
              <button type="button" onClick={() => setSent(false)} className="sf-btn sf-btn-line mt-6">
                Send another message
              </button>
            </div>
          ) : (
            <form noValidate onSubmit={submit} className="mt-5 space-y-5">
              <div className="grid gap-5 @2xl:grid-cols-2">
                <FormField label="Your name" autoComplete="name" value={form.name} error={errors.name} onChange={set("name")} />
                <FormField label="Email address" type="email" autoComplete="email" value={form.email} error={errors.email} onChange={set("email")} />
              </div>
              <FormField label="Message" multiline value={form.message} error={errors.message} onChange={set("message")} />
              <button type="submit" className="sf-btn w-full @2xl:w-auto">
                {contact.buttonText || "Send message"}
              </button>
            </form>
          )}
        </section>
      </div>

      {contact.faqs.length > 0 && (
        <section className="border-t border-(--line)">
          <div className="sf-wrap sf-section grid gap-8 @4xl:grid-cols-[1fr_1.4fr] @4xl:gap-20">
            <h2 className="sf-h2">{contact.faqHeading}</h2>
            <div className="border-t border-(--line)">
              {contact.faqs.map((f) => (
                <details key={f.id} className="group border-b border-(--line)">
                  <summary className="flex min-h-15 list-none items-center justify-between gap-4 py-3 text-base font-semibold [&::-webkit-details-marker]:hidden">
                    {f.title}
                    <ChevronDown className="size-4 shrink-0 transition-transform duration-200 group-open:rotate-180" aria-hidden />
                  </summary>
                  <p className="max-w-prose pb-5 text-(--muted)">{f.text}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

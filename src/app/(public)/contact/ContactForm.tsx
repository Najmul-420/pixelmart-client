"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import toast from "react-hot-toast";

const TOPICS = [
  "General question",
  "Buying & downloads",
  "Selling on PixelMart",
  "Report an asset or review",
  "Payment or refund issue",
  "Press & partnerships",
];

interface FormState {
  name: string;
  email: string;
  topic: string;
  message: string;
}

const EMPTY: FormState = { name: "", email: "", topic: TOPICS[0], message: "" };

export default function ContactForm() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const update = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (form.name.trim().length < 2) next.name = "Please tell us your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = "Enter a valid email address.";
    if (form.message.trim().length < 10) next.message = "Please add a little more detail (at least 10 characters).";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (sending) return;
    if (!validate()) return;
    setSending(true);
    // The studio inbox is handled by the support team — we simulate a short hand-off.
    await new Promise((resolve) => setTimeout(resolve, 700));
    setSending(false);
    setSent(true);
    toast.success("Message sent — we'll be in touch soon.");
  };

  if (sent) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex h-full flex-col items-center justify-center rounded-3xl border border-moss/25 bg-moss-soft px-6 py-16 text-center"
      >
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-moss text-white">
          <CheckCircle2 className="h-7 w-7" />
        </span>
        <h3 className="mt-5 font-display text-2xl font-bold text-ink">Message received!</h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink/70">
          Thanks {form.name.trim().split(/\s+/)[0]} — our support team will reply to{" "}
          <span className="font-semibold text-ink">{form.email.trim()}</span> within one business day.
        </p>
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY);
            setSent(false);
          }}
          className="btn-outline btn-sm mt-6"
        >
          Send another message
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="label">
            Your name
          </label>
          <input
            id="contact-name"
            type="text"
            value={form.name}
            onChange={(event) => update("name", event.target.value)}
            placeholder="Riley Carter"
            className="input"
            autoComplete="name"
          />
          {errors.name && <p className="mt-1.5 text-xs text-rose">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="contact-email" className="label">
            Email address
          </label>
          <input
            id="contact-email"
            type="email"
            value={form.email}
            onChange={(event) => update("email", event.target.value)}
            placeholder="you@studio.com"
            className="input"
            autoComplete="email"
          />
          {errors.email && <p className="mt-1.5 text-xs text-rose">{errors.email}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="contact-topic" className="label">
          What&apos;s this about?
        </label>
        <select
          id="contact-topic"
          value={form.topic}
          onChange={(event) => update("topic", event.target.value)}
          className="input"
        >
          {TOPICS.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="contact-message" className="label">
          Message
        </label>
        <textarea
          id="contact-message"
          value={form.message}
          onChange={(event) => update("message", event.target.value)}
          placeholder="Tell us what you need — include order numbers or asset links if relevant."
          className="textarea min-h-[150px]"
          maxLength={2000}
        />
        <div className="mt-1 flex justify-between text-[11px] text-muted">
          <span>{errors.message ? <span className="text-rose">{errors.message}</span> : "We usually reply within one business day."}</span>
          <span className="font-mono">{form.message.length}/2000</span>
        </div>
      </div>

      <button type="submit" disabled={sending} className="btn-primary btn-lg w-full">
        {sending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending…
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Send message
          </>
        )}
      </button>
    </form>
  );
}

"use client";

import { type FormEvent, useState } from "react";

/** Opens the visitor's email app with the message filled in, so no mail service is needed. */
export function ContactForm({ email, topics }: { email: string; topics: string[] }) {
  const [copied, setCopied] = useState("");
  const [sent, setSent] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const subject = `${form.get("topic")}: ${form.get("name")}`;
    const body = `${form.get("message")}\n\n${form.get("name")}`;
    location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied("Copied");
    } catch {
      setCopied("Select the address to copy it");
    }
    setTimeout(() => setCopied(""), 2500);
  }

  return (
    <>
      <div className="contact-email">
        <a href={`mailto:${email}`}>{email}</a>
        <button type="button" onClick={copy}>Copy</button>
        <span role="status">{copied}</span>
      </div>
      <form className="contact-form" onSubmit={submit}>
        <label>Your name<input name="name" required maxLength={100} autoComplete="name" /></label>
        <label>What do you need?
          <select name="topic">{[...topics, "Something else"].map((t) => <option key={t}>{t}</option>)}</select>
        </label>
        <label>About the project<textarea name="message" rows={5} required maxLength={1500} /></label>
        <button className="btn btn-red" type="submit">Write the email</button>
        <p className="muted" role="status">
          {sent ? "Your email app should be open. If not, copy the address above." : "This opens your email app with the message ready to send."}
        </p>
      </form>
    </>
  );
}

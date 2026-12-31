"use client";

import { useState, type FormEvent } from "react";
import { brand, homes } from "@/lib/content";

/** Opens a pre-filled email. Swap for a server action once a backend is chosen. */
export function VisitForm() {
  const [opened, setOpened] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const body = [
      `Name: ${d.get("name")}`,
      `Phone: ${d.get("phone")}`,
      `Home: ${d.get("home")}`,
      `Preferred date: ${d.get("date") || "Flexible"}`,
      "",
      String(d.get("message") ?? ""),
    ].join("\n");
    const subject = `Visit request: ${d.get("home")}`;
    location.href = `mailto:${brand.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  };

  return (
    <form className="visit-form" onSubmit={submit}>
      <label>
        Name
        <input name="name" autoComplete="name" required />
      </label>
      <label>
        Phone
        <input name="phone" type="tel" autoComplete="tel" pattern="[0-9+\(\) \-]{7,}" title="A phone number with at least 7 digits" required />
      </label>
      <label>
        Home
        <select name="home" defaultValue="Help me choose">
          <option>Help me choose</option>
          {homes.map((h) => (
            <option key={h.name}>{h.name}</option>
          ))}
        </select>
      </label>
      <label>
        Preferred date
        <input name="date" type="date" />
      </label>
      <label className="wide">
        What matters to you in a home?
        <textarea name="message" rows={3} />
      </label>
      <button className="button wide" type="submit">
        Request a visit by email
      </button>
      <p className="wide form-note" role="status">
        {opened
          ? `Your email app should be open with the request filled in. Press send there, or write to ${brand.email}.`
          : "This opens your email app with the details filled in."}
      </p>
    </form>
  );
}

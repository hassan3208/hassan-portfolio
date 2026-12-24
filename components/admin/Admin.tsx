"use client";

import { type FormEvent, useEffect, useState } from "react";
import { FieldInput } from "./FieldInput";
import { describeIssue, type Item, listSections, type ListSection, profileFields } from "./fields";
import type { Issue } from "@/lib/schema";

type Content = { profile: Item } & Record<ListSection["key"], Item[]>;
type Notice = { kind: "ok" | "error"; text: string; issues?: string[] };

async function call(path: string, method = "GET", body?: unknown) {
  try {
    const response = await fetch(`/api/admin/${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json().catch(() => ({ error: response.status === 413 ? "The new images are too large to save together. Save fewer at a time." : "The server did not respond properly." }));
    return { ok: response.ok, status: response.status, data };
  } catch {
    return { ok: false, status: 0, data: { error: "No connection. Your changes are still here, try again." } };
  }
}

export function Admin({ signedIn }: { signedIn: boolean }) {
  const [open, setOpen] = useState(signedIn);
  return open ? <Editor onSignedOut={() => setOpen(false)} /> : <SignIn onDone={() => setOpen(true)} />;
}

function SignIn({ onDone }: { onDone: () => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const result = await call("login", "POST", { password: new FormData(event.currentTarget).get("password") });
    setBusy(false);
    if (result.ok) onDone();
    else setError(result.data.error);
  }
  return (
    <main className="admin a-signin">
      <form onSubmit={submit}>
        <h1>Portfolio admin</h1>
        <div className="a-field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus />
        </div>
        {error && <p className="a-error" role="alert">{error}</p>}
        <button className="a-btn a-primary" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </main>
  );
}

function Editor({ onSignedOut }: { onSignedOut: () => void }) {
  const [content, setContent] = useState<Content | null>(null);
  const [version, setVersion] = useState("");
  const [redeploys, setRedeploys] = useState(false);
  const [tab, setTab] = useState("profile");
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);

  useEffect(() => {
    void call("content").then((result) => {
      if (result.status === 401) return onSignedOut();
      if (!result.ok) return setNotice({ kind: "error", text: result.data.error });
      setContent(result.data.content);
      setVersion(result.data.version);
      setRedeploys(result.data.redeploys);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  function change(next: Content) {
    setContent(next);
    setDirty(true);
    setNotice(null);
  }

  async function save() {
    setBusy(true);
    const result = await call("content", "PUT", { content, version });
    setBusy(false);
    if (result.ok) {
      setContent(result.data.content);
      setVersion(result.data.version);
      setDirty(false);
      setNotice({ kind: "ok", text: redeploys ? "Saved. Your site updates once Vercel finishes deploying, usually in a minute or two." : "Saved to content/portfolio.json." });
    } else {
      const text = result.status === 401 ? "Your session ended. Open /admin in a new tab, sign in, then save here again." : result.data.error;
      setNotice({ kind: "error", text, issues: result.data.issues?.map((issue: Issue) => describeIssue(issue, content!)) });
    }
  }

  async function signOut() {
    await call("logout", "POST");
    onSignedOut();
  }

  const section = listSections.find((s) => s.key === tab);
  return (
    <main className="admin">
      <header className="a-top">
        <h1>Portfolio admin</h1>
        <div>
          <a className="a-btn" href="/" target="_blank">View site</a>
          <button type="button" className="a-btn" onClick={signOut} disabled={dirty} title={dirty ? "Save your changes first" : undefined}>Sign out</button>
        </div>
      </header>
      <nav className="a-tabs" aria-label="Sections">
        {[{ key: "profile", label: "Profile" }, ...listSections].map((s) => (
          <button key={s.key} type="button" aria-current={tab === s.key ? "true" : undefined} onClick={() => setTab(s.key)}>{s.label}</button>
        ))}
      </nav>

      {!content && !notice && <p>Loading…</p>}
      {content && !section && (
        <div className="a-card a-grid">
          {profileFields.map((field) => (
            <FieldInput key={field.key} field={field} value={content.profile[field.key]} onChange={(value) => change({ ...content, profile: { ...content.profile, [field.key]: value } })} />
          ))}
        </div>
      )}
      {content && section && (
        <ListEditor key={section.key} section={section} items={content[section.key]} onChange={(items) => change({ ...content, [section.key]: items })} />
      )}

      <div className="a-save">
        <div role="status">
          {notice ? (
            <div className={notice.kind === "error" ? "a-error" : "a-ok"}>
              <p>{notice.text}</p>
              {notice.issues && <ul>{notice.issues.map((issue) => <li key={issue}>{issue}</li>)}</ul>}
            </div>
          ) : dirty ? "You have unsaved changes." : "Everything is saved."}
        </div>
        <button type="button" className="a-btn a-primary" onClick={save} disabled={!dirty || busy}>{busy ? "Saving…" : "Save changes"}</button>
      </div>
    </main>
  );
}

function ListEditor({ section, items, onChange }: { section: ListSection; items: Item[]; onChange: (items: Item[]) => void }) {
  const [open, setOpen] = useState(-1);
  const [confirming, setConfirming] = useState(-1);

  function move(from: number, to: number) {
    const next = [...items];
    next.splice(to, 0, ...next.splice(from, 1));
    setOpen(open === from ? to : open === to ? from : open);
    setConfirming(-1);
    onChange(next);
  }
  function remove(index: number) {
    setConfirming(-1);
    setOpen(-1);
    onChange(items.filter((_, i) => i !== index));
  }

  return (
    <div className="a-list">
      <button type="button" className="a-btn a-primary" onClick={() => { onChange([structuredClone(section.empty), ...items]); setOpen(0); setConfirming(-1); }}>
        Add {section.one}
      </button>
      {items.length === 0 && <p>Nothing here yet.</p>}
      {items.map((item, i) => (
        <section key={i} className="a-card">
          <div className="a-row">
            <button type="button" className="a-name" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{section.title(item)}</button>
            <div>
              {confirming === i ? (
                <>
                  <span>Delete this?</span>
                  <button type="button" className="a-btn a-danger" onClick={() => remove(i)}>Delete</button>
                  <button type="button" className="a-btn" onClick={() => setConfirming(-1)}>Keep</button>
                </>
              ) : (
                <>
                  <button type="button" className="a-btn" disabled={i === 0} aria-label={`Move ${section.title(item)} up`} onClick={() => move(i, i - 1)}>Up</button>
                  <button type="button" className="a-btn" disabled={i === items.length - 1} aria-label={`Move ${section.title(item)} down`} onClick={() => move(i, i + 1)}>Down</button>
                  <button type="button" className="a-btn" onClick={() => setOpen(open === i ? -1 : i)}>{open === i ? "Close" : "Edit"}</button>
                  <button type="button" className="a-btn" onClick={() => setConfirming(i)}>Delete</button>
                </>
              )}
            </div>
          </div>
          {open === i && (
            <div className="a-grid">
              {section.fields.map((field) => (
                <FieldInput key={field.key} field={field} value={item[field.key]} onChange={(value) => onChange(items.map((it, n) => (n === i ? { ...it, [field.key]: value } : it)))} />
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}

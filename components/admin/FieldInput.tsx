"use client";

import { type ChangeEvent, useId, useState } from "react";
import type { Field, Item } from "./fields";

type Props = { field: Field; value: unknown; onChange: (value: unknown) => void };

export function FieldInput({ field, value, onChange }: Props) {
  const id = useId();
  const type = field.type ?? "text";

  if (type === "check") {
    return (
      <label className="a-check">
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
        {field.label}
      </label>
    );
  }
  if (type === "pairs") return <Pairs field={field} rows={(value as Item[]) ?? []} onChange={onChange} />;

  const text = type === "lines" ? ((value as string[]) ?? []).join("\n") : String(value ?? "");
  return (
    <div className={`a-field ${type === "area" || type === "lines" || type === "image" ? "a-wide" : ""}`}>
      <label htmlFor={id}>{field.label}</label>
      {type === "text" && <input id={id} value={text} onChange={(e) => onChange(e.target.value)} />}
      {type === "color" && <input id={id} type="color" value={text} onChange={(e) => onChange(e.target.value)} />}
      {type === "area" && <textarea id={id} rows={3} value={text} onChange={(e) => onChange(e.target.value)} />}
      {type === "lines" && (
        <textarea id={id} rows={Math.min(12, Math.max(4, text.split("\n").length + 1))} value={text} onChange={(e) => onChange(e.target.value === "" ? [] : e.target.value.split("\n"))} />
      )}
      {type === "image" && <ImageInput id={id} value={text} onChange={onChange} />}
      {field.hint && <small>{field.hint}</small>}
    </div>
  );
}

function Pairs({ field, rows, onChange }: { field: Field; rows: Item[]; onChange: (value: unknown) => void }) {
  const [a, b] = field.pair!;
  const set = (i: number, key: string, value: string) => onChange(rows.map((row, n) => (n === i ? { ...row, [key]: value } : row)));
  return (
    <fieldset className="a-field a-wide">
      <legend>{field.label}</legend>
      {rows.map((row, i) => (
        <div className="a-pair" key={i}>
          <input aria-label={`${field.label} ${i + 1} ${a}`} placeholder={a} value={String(row[a] ?? "")} onChange={(e) => set(i, a, e.target.value)} />
          <input aria-label={`${field.label} ${i + 1} ${b}`} placeholder={b} value={String(row[b] ?? "")} onChange={(e) => set(i, b, e.target.value)} />
          <button type="button" className="a-btn" onClick={() => onChange(rows.filter((_, n) => n !== i))}>Remove</button>
        </div>
      ))}
      <button type="button" className="a-btn" onClick={() => onChange([...rows, { [a]: "", [b]: "" }])}>Add row</button>
    </fieldset>
  );
}

function ImageInput({ id, value, onChange }: { id: string; value: string; onChange: (value: unknown) => void }) {
  const [error, setError] = useState("");
  async function pick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    try {
      onChange(await shrink(file));
    } catch {
      setError("That image could not be read. Try a JPG or PNG.");
    }
  }
  return (
    <div className="a-image">
      {value && <img src={value} alt="Preview" />}
      <input id={id} type="file" accept="image/*" onChange={pick} />
      {value && <button type="button" className="a-btn" onClick={() => onChange("")}>Remove image</button>}
      {error && <p className="a-error" role="alert">{error}</p>}
    </div>
  );
}

/** Resizes in the browser so phone photos stay small enough to save. */
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

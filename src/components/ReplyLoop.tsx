"use client";
import { useState } from "react";
import type { Change, Item } from "@/lib/schemas";

export default function ReplyLoop({ request, items, changes, onChanges }: { request: string; items: Item[]; changes: Change[] | null; onChanges: (c: Change[]) => void }) {
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function compare() {
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/reply", { method: "POST", body: JSON.stringify({ request, items, reply }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onChanges(data.changes);
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  }

  return (
    <div className="space-y-3">
      <textarea aria-label="Client reply" className="field" rows={6} placeholder="Paste the client’s reply" value={reply} onChange={(e) => setReply(e.target.value)} />
      <button className="btn" disabled={busy || reply.trim().length < 10} onClick={compare}>{busy ? "Comparing…" : "Compare reply"}</button>
      {error && <p role="alert" className="text-rose-700">{error}</p>}
      {changes?.length === 0 && <p>No changes found with a matching quote. Read the reply yourself to confirm.</p>}
      {changes?.map((c, n) => (
        <div key={n} className="card">
          <strong className={c.type === "Conflict" ? "text-rose-700" : ""}>{c.type} {c.itemId}</strong>
          <p>{c.note}</p>
          <p className="text-sm text-slate-600">Client said: “{c.quote}”</p>
        </div>
      ))}
    </div>
  );
}

"use client";
import { useState } from "react";
import type { Item } from "@/lib/schemas";
import { findQuote } from "@/lib/verification";

export const MARK = { Confirmed: "bg-emerald-200", Unclear: "bg-amber-200", Missing: "bg-rose-200" };

export default function AnalysisResults({ request, items, onChange }: { request: string; items: Item[]; onChange: (i: Item[]) => void }) {
  const [active, setActive] = useState("");
  const item = items.find((i) => i.id === active);
  const span = item ? findQuote(request, item.evidence) : null;
  const edit = (id: string, detail: string) =>
    onChange(items.map((i) => (i.id === id ? { ...i, detail, status: i.status === "Confirmed" ? "Unclear" : i.status, question: i.question || "Edited by the team: confirm with the client." } : i)));

  const [copied, setCopied] = useState("");
  const questions = items.filter((i) => i.status !== "Confirmed")
    .map((i, n) => `${n + 1}. ${i.question && !i.question.startsWith("Edited by") ? i.question : `Can you confirm: ${i.detail}`}`);
  const copy = () =>
    navigator.clipboard.writeText(`Hi, thank you for your request. Before we start, could you help us with these?\n\n${questions.join("\n")}`)
      .then(() => setCopied("Copied. Paste it to your client."), () => setCopied("Copy failed. Please try again."));
  const count = (s: Item["status"]) => items.filter((i) => i.status === s).length;
  const score = Math.round((count("Confirmed") / (items.length || 1)) * 100);

  return (
    <>
    <div className="card mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <strong className="title">{score}% of requirements confirmed</strong>
        <div className="flex gap-2">
          {(["Confirmed", "Unclear", "Missing"] as const).map((s) => <span key={s} className={`pill ${MARK[s]}`}>{count(s)} {s}</span>)}
        </div>
      </div>
      <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-slate-100">
        {(["Confirmed", "Unclear", "Missing"] as const).map((s) => <span key={s} className={MARK[s]} style={{ flexGrow: count(s) }} />)}
      </div>
      {questions.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button className="btn" onClick={copy}>Copy questions for client</button>
          <span role="status">{copied}</span>
        </div>
      )}
    </div>
    <div className="grid gap-6 md:grid-cols-2">
      <aside className="card h-fit whitespace-pre-wrap md:sticky md:top-4">
        <h2 className="mb-2 font-bold">Client’s words</h2>
        {span ? <>{request.slice(0, span[0])}<mark className={MARK[item!.status]}>{request.slice(...span)}</mark>{request.slice(span[1])}</> : request}
      </aside>
      <ul className="space-y-3">
        {items.map((i) => (
          <li key={i.id} className={`card edge-${i.status} ${active === i.id ? "border-blue-700" : ""}`}>
            <div className="flex items-start justify-between gap-2">
              <strong>{i.id}. {i.title}</strong>
              <span className={`pill ${MARK[i.status]}`}>{i.status}</span>
            </div>
            <textarea aria-label={`Edit ${i.title}`} className="field mt-2" rows={2} value={i.detail} onChange={(e) => edit(i.id, e.target.value)} />
            {i.question && <p className="text-sm">Ask: {i.question}</p>}
            {i.evidence && <button className="mt-1 text-sm text-blue-700 underline" onClick={() => setActive(i.id)}>Show evidence</button>}
          </li>
        ))}
      </ul>
    </div>
    </>
  );
}

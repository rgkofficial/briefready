"use client";
import { useState } from "react";
import AnalysisResults from "@/components/AnalysisResults";
import ExportBrief from "@/components/ExportBrief";
import ReplyLoop from "@/components/ReplyLoop";
import type { Analysis, Change } from "@/lib/schemas";

const SAMPLE = "Hi, we need a modern website for our bakery. Customers should be able to order cakes online and pay by UPI. We want it soon, before the festival season.";
const TABS = ["Home", "Analyse", "Review", "Reply loop", "Brief"] as const;

export default function Page() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Home");
  const [request, setRequest] = useState("");
  const [source, setSource] = useState("");
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [changes, setChanges] = useState<Change[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function analyse() {
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/analyze", { method: "POST", body: JSON.stringify({ request }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setAnalysis(data); setSource(request); setChanges(null); setTab("Review");
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  }

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-8">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <button className="brand" onClick={() => setTab("Home")}>Brief<mark>Ready</mark></button>
        <nav className="steps">
          {TABS.map((t, n) => (
            <button key={t} disabled={n > 1 && !analysis} aria-current={tab === t ? "page" : undefined} onClick={() => setTab(t)}>{t}</button>
          ))}
        </nav>
      </header>
      {tab === "Home" && (
        <>
          <section className="hero">
            <div>
              <h1>Know what the client meant before you build it.</h1>
              <p className="my-6 text-lg text-indigo-100">Paste a messy request. Get evidence-linked requirements, the questions to ask and a brief you can share.</p>
              <button className="btn btn-gold" onClick={() => setTab("Analyse")}>Analyse a request</button>
            </div>
            <figure className="note">
              <figcaption className="mb-3 font-bold">An example message, marked up</figcaption>
              <p>We need a <mark className="bg-amber-200">modern</mark> website. Customers should <mark className="bg-emerald-200">order cakes online</mark> and <mark className="bg-emerald-200">pay by UPI</mark>. We want it <mark className="bg-amber-200">soon</mark>.</p>
              <p className="mt-4"><mark className="bg-rose-200">Missing: budget, exact deadline</mark></p>
            </figure>
          </section>
          <ol className="mt-8 grid gap-4 sm:grid-cols-3">
            {[["1. Paste", "Drop in the client’s message as it arrived."], ["2. Review", "See what is confirmed, unclear and missing."], ["3. Follow up", "Compare the reply, then export the brief."]].map(([h, d]) => (
              <li key={h} className="card"><strong className="text-lg">{h}</strong><p className="mt-1 text-slate-600">{d}</p></li>
            ))}
          </ol>
          <section className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="card">
              <h2 className="title">Without BriefReady</h2>
              <p className="mt-2 text-slate-600">“Modern” and “soon” get guessed. Budget is never asked. The team finds out after building.</p>
            </div>
            <div className="card">
              <h2 className="title">With BriefReady</h2>
              <p className="mt-2 text-slate-600">Vague words are flagged, gaps become questions and confirmed points link back to the client’s own words.</p>
            </div>
          </section>
          <footer className="mt-10 text-center font-bold">Built by GLARY TECH TITANS</footer>
        </>
      )}
      {tab === "Analyse" && (
        <section className="card space-y-4">
          <h2 className="title">What did the client say?</h2>
          <textarea aria-label="Client request" className="field" rows={10} maxLength={6000} placeholder="Paste the client’s request" value={request} onChange={(e) => setRequest(e.target.value)} />
          <div className="flex gap-4">
            <button className="btn" disabled={busy || request.trim().length < 10} onClick={analyse}>{busy ? "Analysing…" : "Analyse request"}</button>
            <button className="underline" onClick={() => setRequest(SAMPLE)}>Use sample</button>
          </div>
          {error && <p role="alert" className="text-rose-700">{error}</p>}
        </section>
      )}
      {analysis && (
        <>
          {tab === "Review" && <><p className="mb-4">{analysis.summary}</p><button className="btn mb-6" onClick={() => setTab("Brief")}>Open draft brief</button><AnalysisResults request={source} items={analysis.items} onChange={(items) => setAnalysis({ ...analysis, items })} /></>}
          <div hidden={tab !== "Reply loop"}><ReplyLoop key={source} request={source} items={analysis.items} changes={changes} onChanges={setChanges} /></div>
          <div hidden={tab !== "Brief"}><ExportBrief key={JSON.stringify([source, analysis, changes])} request={source} analysis={analysis} changes={changes ?? []} /></div>
        </>
      )}
    </main>
  );
}

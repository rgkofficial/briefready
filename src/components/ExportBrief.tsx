"use client";
import { useState } from "react";
import type { Analysis, Change } from "@/lib/schemas";

function build({ summary, items, deliverables }: Analysis, changes: Change[], request: string) {
  const section = (s: string) => items.filter((i) => i.status === s)
    .map((i) => `- ${i.id} ${i.title}: ${i.detail}`).join("\n") || "- None";
  const replies = changes.map((c) => `- ${c.type} ${c.itemId}: ${c.note} (“${c.quote}”)`).join("\n") || "- None";
  const questions = items.filter((i) => i.status !== "Confirmed")
    .map((i, n) => `${n + 1}. ${i.question && !i.question.startsWith("Edited by") ? i.question : `Can you confirm: ${i.detail}`}`).join("\n") || "None";
  const quoted = request.split("\n").map((l) => `> ${l}`).join("\n");
  const checklist = deliverables.map((d) => `- [ ] ${d}`).join("\n") || "- [ ] To be agreed with the client";
  return `# Project brief\n\n${summary}\n\n## Original request\n${quoted}\n\n## Confirmed requirements\n${section("Confirmed")}\n\n## Unclear wording\n${section("Unclear")}\n\n## Missing decisions\n${section("Missing")}\n\n## Deliverables checklist\n${checklist}\n\n## Questions for the client\n${questions}\n\n## Changes from client reply\n${replies}\n`;
}

export default function ExportBrief({ analysis, changes, request }: { analysis: Analysis; changes: Change[]; request: string }) {
  const [draft, setDraft] = useState(() => build(analysis, changes, request));
  const [note, setNote] = useState("");
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([draft], { type: "text/markdown" }));
    a.download = "project-brief.md";
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <div className="space-y-3">
      <textarea aria-label="Project brief" className="field" rows={20} value={draft} onChange={(e) => setDraft(e.target.value)} />
      <div className="flex gap-2">
        <button className="btn" onClick={() => navigator.clipboard.writeText(draft).then(() => setNote("Copied"), () => setNote("Copy failed. Select the text instead."))}>Copy brief</button>
        <button className="btn" onClick={download}>Download brief</button>
        <span role="status">{note}</span>
      </div>
    </div>
  );
}

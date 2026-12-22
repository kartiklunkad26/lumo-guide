"use client";

import { useState } from "react";

export function SkillPrompt({ prompt }: { prompt: string }) {
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus("Copied. Paste it into your coding assistant.");
    } catch {
      setStatus("Select the prompt below and copy it manually.");
    }
  }

  return (
    <div className="mt-5 rounded-xl border border-[#c9cec6] bg-(--lumo-panel) p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#355b50]">Your first prompt</p>
        <button type="button" onClick={copy} className="rounded-md border border-[#a6b9ad] px-3 py-2 text-sm font-medium hover:bg-(--lumo-panel-2) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--lumo-accent)">
          Copy prompt
        </button>
      </div>
      <p className="mt-4 select-all font-mono text-sm leading-relaxed text-slate-700">{prompt}</p>
      <p aria-live="polite" className="mt-3 min-h-5 text-xs text-slate-600">{status}</p>
    </div>
  );
}

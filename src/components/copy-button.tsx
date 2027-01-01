"use client";

import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
  const [label, setLabel] = useState("Copy code");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setLabel("Copied");
    } catch {
      setLabel("Select the code to copy it");
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-live="polite"
      className="cursor-pointer rounded-full border border-line bg-surface px-5 py-3 font-medium transition hover:border-accent"
    >
      {label}
    </button>
  );
}

"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";

function extractText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

function extractLanguage(node: React.ReactNode): string | null {
  if (React.isValidElement<{ className?: string }>(node)) {
    const className = node.props.className ?? "";
    const match = /language-([a-zA-Z0-9_-]+)/.exec(className);
    if (match?.[1]) return match[1];
  }
  return null;
}

export function CodeBlock({ children }: { children?: React.ReactNode }) {
  const [copied, setCopied] = React.useState(false);
  const rawCode = React.useMemo(() => extractText(children), [children]);
  const language = React.useMemo(() => extractLanguage(children), [children]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(rawCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="my-5 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-100">
      <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/80 px-4 py-2 text-xs text-zinc-400">
        <span className="font-mono uppercase tracking-wide">
          {language ?? "kode"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Salin kode"
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-emerald-400" />
              <span>Tersalin</span>
            </>
          ) : (
            <>
              <Copy className="size-3.5" />
              <span>Salin</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-sm leading-relaxed [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit [&_code]:text-sm">
        {children}
      </pre>
    </div>
  );
}

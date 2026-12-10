"use client";

import * as React from "react";
import { MarkdownRenderer } from "@/components/markdown/markdown-renderer";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function MarkdownEditor({
  name,
  defaultValue,
}: {
  name: string;
  defaultValue: string;
}) {
  const [value, setValue] = React.useState(defaultValue);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-2">
        <Label htmlFor={name}>Konten Markdown</Label>
        <Textarea
          id={name}
          name={name}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          rows={20}
          className="min-h-[460px] font-mono text-sm"
          placeholder="## Tujuan Belajar&#10;&#10;Tulis materi di sini..."
        />
      </div>

      <div className="space-y-2">
        <span className="block text-sm font-medium text-foreground">
          Pratinjau Langsung
        </span>
        <div className="min-h-[460px] overflow-y-auto rounded-xl border border-border bg-card p-5">
          {value.trim() ? (
            <MarkdownRenderer content={value} />
          ) : (
            <p className="text-sm text-muted-foreground">
              Pratinjau materi akan muncul di sini.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}


"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ConfirmDeleteButton({
  confirmMessage,
  label = "Hapus",
}: {
  confirmMessage: string;
  label?: string;
}) {
  const [confirming, setConfirming] = React.useState(false);

  if (!confirming) {
    return (
      <Button
        type="button"
        variant="destructive"
        size="sm"
        onClick={() => setConfirming(true)}
      >
        <Trash2 className="size-3.5" />
        <span>{label}</span>
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/5 px-2.5 py-1.5 text-xs">
      <span className="font-medium text-destructive">{confirmMessage}</span>
      <Button type="submit" variant="destructive" size="xs">
        Ya, hapus
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="xs"
        onClick={() => setConfirming(false)}
      >
        Batal
      </Button>
    </div>
  );
}


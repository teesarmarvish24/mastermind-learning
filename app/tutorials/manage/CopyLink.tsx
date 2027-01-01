"use client";

import { useState } from "react";

export default function CopyLink({ path }: { path: string }) {
  const [copied, setCopied] = useState("");
  return (
    <button
      type="button"
      className="focus-ring btn-press rounded-md bg-navy-100 text-navy-800 text-sm font-semibold px-4 py-2.5"
      onClick={() => {
        const link = `${window.location.origin}${path}`;
        navigator.clipboard.writeText(link).then(() => setCopied("Copied"), () => setCopied(link));
      }}
    >
      {copied || "Copy link"}
    </button>
  );
}

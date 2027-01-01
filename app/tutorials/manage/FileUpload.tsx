"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { extensionOf, FILE_TYPES, MAX_FILE_BYTES } from "@/lib/files";
import { recordFile } from "./actions";

export default function FileUpload({ lessonId }: { lessonId: string }) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function upload(file: File): Promise<string> {
    const extension = extensionOf(file.name), mime = FILE_TYPES[extension];
    if (!mime) return `${file.name}: this file type is not accepted.`;
    if (file.size > MAX_FILE_BYTES) return `${file.name} is over 50 MB. For a long video, paste a video link instead.`;
    if (file.size === 0) return `${file.name} is empty.`;
    const store = createClient().storage.from("tutorials");
    const path = `${lessonId}/${crypto.randomUUID()}.${extension}`;
    const { error } = await store.upload(path, file, { contentType: mime });
    if (error) return `${file.name} could not be uploaded. Check your connection and try again.`;
    const result = await recordFile({ lesson_id: lessonId, file_name: file.name.slice(-200), path, mime_type: mime, size_bytes: file.size }).catch(() => ({ error: "failed" }));
    if (!result.error) return "";
    await store.remove([path]);
    return `${file.name} could not be saved. Please try again.`;
  }

  return (
    <div>
      <label className="block text-sm font-semibold text-navy-700 mb-1.5">
        Add files
        <input
          type="file"
          multiple
          disabled={busy}
          accept={Object.keys(FILE_TYPES).map((e) => `.${e}`).join(",")}
          className="mt-1.5 block w-full text-sm font-normal text-navy-600 file:mr-3 file:rounded-md file:border-0 file:bg-navy-100 file:px-4 file:py-2.5 file:font-semibold file:text-navy-800"
          onChange={async (e) => {
            const input = e.currentTarget, files = [...(input.files ?? [])], problems: string[] = [];
            setBusy(true);
            for (const [i, file] of files.entries()) {
              setMessage(`Uploading ${i + 1} of ${files.length}: ${file.name}`);
              const problem = await upload(file).catch(() => `${file.name} could not be uploaded. Please try again.`);
              if (problem) problems.push(problem);
            }
            input.value = "";
            setBusy(false);
            setMessage(problems.join(" ") || "Uploaded.");
          }}
        />
      </label>
      <p className="text-xs text-navy-600">PDF, Word, PowerPoint, Excel, images, text, ZIP, MP4 or WebM. Up to 50 MB each.</p>
      <p role="status" className="text-sm text-navy-700 mt-1">{message}</p>
    </div>
  );
}

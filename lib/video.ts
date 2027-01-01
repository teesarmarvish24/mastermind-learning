/** The address that plays a YouTube, Vimeo or Google Drive video inside a page, or null for anything else. */
export function videoEmbedUrl(link: string): string | null {
  let url: URL;
  try {
    url = new URL(link.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.replace(/^(www|m)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);

  if (host === "youtu.be" || host === "youtube.com") {
    const id = host === "youtu.be" ? parts[0] : parts[0] === "watch" ? url.searchParams.get("v") : ["shorts", "live", "embed"].includes(parts[0]) ? parts[1] : null;
    return id && /^[\w-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  }
  if (host === "vimeo.com") {
    if (!/^\d+$/.test(parts[0] ?? "")) return null;
    // Unlisted Vimeo links carry a second code that the player needs.
    return `https://player.vimeo.com/video/${parts[0]}${/^[0-9a-f]+$/.test(parts[1] ?? "") ? `?h=${parts[1]}` : ""}`;
  }
  if (host === "drive.google.com" && parts[0] === "file" && parts[1] === "d" && /^[\w-]{20,}$/.test(parts[2] ?? "")) {
    return `https://drive.google.com/file/d/${parts[2]}/preview`;
  }
  return null;
}

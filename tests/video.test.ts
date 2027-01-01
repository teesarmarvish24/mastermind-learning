import { expect, it } from "vitest";
import { videoEmbedUrl } from "@/lib/video";

const yt = "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ";
it.each([
  ["https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=4s", yt],
  ["https://youtu.be/dQw4w9WgXcQ?si=abc", yt],
  ["https://youtube.com/live/dQw4w9WgXcQ", yt],
  ["https://vimeo.com/123456789", "https://player.vimeo.com/video/123456789"],
  ["https://vimeo.com/123456789/ab12cd", "https://player.vimeo.com/video/123456789?h=ab12cd"],
  ["https://drive.google.com/file/d/1-3Vk2gbONKClvtsWOna7riAq-MU96z7r/view?usp=drivesdk", "https://drive.google.com/file/d/1-3Vk2gbONKClvtsWOna7riAq-MU96z7r/preview"],
  ["http://youtu.be/dQw4w9WgXcQ", null],
  ["https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ", null],
  ["https://youtu.be/%22onload=", null],
  ["javascript:alert(1)", null],
  ["hello", null],
])("%s", (link, embed) => expect(videoEmbedUrl(link)).toBe(embed));

/** @type {import('next').NextConfig} */
const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const dev = process.env.NODE_ENV === "development";
// Next.js writes small scripts into each page, so inline scripts must be allowed while pages are built ahead of time.
const policy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${supabase}`,
  `media-src 'self' ${supabase}`,
  `connect-src 'self' ${supabase}${dev ? " ws:" : ""}`,
  "font-src 'self'",
  "frame-src https://www.youtube-nocookie.com https://www.youtube.com https://player.vimeo.com https://drive.google.com",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  headers: async () => [{
    source: "/:path*",
    headers: [
      { key: "Content-Security-Policy", value: policy },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ],
  }],
  // statusCode rather than permanent: Next.js would otherwise answer 308, and Launch Shield G7 asks for 301.
  redirects: async () => [
    ["/mastermind", "/learning"], ["/ansys-simulation-mastery", "/simulation-mastery"],
    // Where things were before each organisation had its own address
    ["/:page(login|signup|forgot-password|reset-password)", "/learning/:page"], ["/dashboard", "/learning/portal"], ["/modules/:rest*", "/learning/portal"], ["/join/:code", "/learning/join/:code"],
    ["/tutorials/manage", "/learning/manage"], ["/tutorials/manage/assessment/:id", "/learning/manage/assessment/:id"], ["/tutorials/manage/:id", "/learning/manage/courses/:id"], ["/tutorials/:rest*", "/learning/portal/:rest*"],
    ["/business/:page(login|signup)", "/scaleup/:page"], ["/business/manage/:rest*", "/scaleup/manage/:rest*"], ["/business/:page(orders|numbers|export)", "/scaleup/portal"], ["/business/:rest*", "/scaleup/portal/:rest*"],
    ["/contact", "/#enquire"], ["/scaleup/check", "/scaleup"], ["/plans/simulation", "/simulation-mastery/plans"], ["/plans/:site(learning|scaleup)", "/:site/plans"],
  ].map(([source, destination]) => ({ source, destination, statusCode: 301 })),
};

module.exports = nextConfig;

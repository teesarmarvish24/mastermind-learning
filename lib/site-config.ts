/** The public address. Set NEXT_PUBLIC_SITE_URL once the domain is chosen; until then Vercel's own address is used. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const ANSYS_LMS_URL =
  process.env.NEXT_PUBLIC_ANSYS_LMS_URL || "https://ansys-tutorial-lms.vercel.app";

export const ANSYS_LMS_LOGIN_URL = `${ANSYS_LMS_URL}/login`;

/** Shown in the footer, such as ["Instagram", "https://instagram.com/your-name"]. Add only accounts the owner has confirmed. */
export const SOCIAL_LINKS: [string, string][] = [];

/** A public inbox the owner reads. Empty until there is one: the site then points to the contact form instead. */
export const CONTACT_EMAIL = "";

/** The PERRIO course. Set `open` to true to launch it: the modules are built and waiting. */
export const PERRIO = { title: "How to Really Learn and Become an A‑Grade Student", open: false };

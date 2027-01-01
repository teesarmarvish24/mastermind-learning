export const ANSYS_LMS_URL =
  process.env.NEXT_PUBLIC_ANSYS_LMS_URL || "https://ansys-tutorial-lms.vercel.app";

export const ANSYS_LMS_REQUEST_ACCESS_URL = `${ANSYS_LMS_URL}/request-access`;
export const ANSYS_LMS_LOGIN_URL = `${ANSYS_LMS_URL}/login`;

export const SOCIAL_LINKS = {
  instagram: "https://instagram.com/mastermindlearning",
  linkedin: "https://linkedin.com/company/mastermindlearning",
  twitter: "https://twitter.com/mastermindlearn",
};

export const CONTACT_EMAIL = "hello@mastermindlearning.com";

/** The PERRIO course. Set `open` to true to launch it: the modules are built and waiting. */
export const PERRIO = { title: "How to Really Learn and Become an A-Grade Student", open: false };

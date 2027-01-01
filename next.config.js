/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // statusCode rather than permanent: Next.js would otherwise answer 308, and Launch Shield G7 asks for 301.
  redirects: async () => [
    { source: "/mastermind", destination: "/learning", statusCode: 301 },
    { source: "/ansys-simulation-mastery", destination: "/simulation-mastery", statusCode: 301 },
  ],
};

module.exports = nextConfig;

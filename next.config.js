/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    typedRoutes: true,
  },
  env: {
    CONGRESS_API_KEY: process.env.CONGRESS_API_KEY,
    GOVINFO_API_KEY: process.env.GOVINFO_API_KEY,
    ENABLE_ENHANCED_SCORING: process.env.ENABLE_ENHANCED_SCORING,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  },
  // Reduce hydration warnings
  reactStrictMode: true,
  // Better error overlay
  onDemandEntries: {
    maxInactiveAge: 25 * 1000,
    pagesBufferLength: 2,
  },
}

module.exports = nextConfig

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config, { isServer }) => {
    if (isServer && config?.output) {
      const current = config.output.chunkFilename;
      if (typeof current === "string" && !current.includes("chunks/")) {
        config.output.chunkFilename = `chunks/${current}`;
      } else if (current == null) {
        config.output.chunkFilename = "chunks/[id].js";
      }
    }
    return config;
  },
};

module.exports = nextConfig;

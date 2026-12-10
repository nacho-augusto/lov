import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Transpile the Three.js ecosystem so their ESM/JSX builds work across
  // Next's server/client boundary without resolution surprises.
  transpilePackages: [
    "three",
    "@react-three/fiber",
    "@react-three/drei",
    "@react-three/postprocessing",
    "postprocessing",
    "maath",
  ],
  // Bottom-left would sit on the admin sidebar's sign-out button.
  devIndicators: { position: "bottom-right" },
  experimental: {
    // Styles arrive with the HTML: no render-blocking stylesheet requests on first load.
    inlineCss: true,
    // Admin receipts are uploaded through Server Actions (capped at 4 MB in the action).
    serverActions: { bodySizeLimit: "5mb" },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // Next 16 requires an explicit allowlist; hero plates use 85–90, the rest 75.
    qualities: [60, 75, 85, 90],
  },
};

export default nextConfig;

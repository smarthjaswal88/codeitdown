import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // AVIF first, WebP as the fallback — both far smaller than the source.
    formats: ["image/avif", "image/webp"],
  },
  // The demo streams; make sure nothing between here and the browser buffers it.
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/api/run",
        headers: [
          { key: "Cache-Control", value: "no-store" },
          { key: "X-Accel-Buffering", value: "no" },
        ],
      },
    ];
  },
};

export default nextConfig;

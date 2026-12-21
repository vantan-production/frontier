import type { NextConfig } from "next";

// バックエンドは CORS を許可していないため、ブラウザからは同一オリジンの /api/v1 を呼び、
// Next のサーバーが中継する。rewrites はビルド時に確定するので、変更したら再ビルドが必要。
const backendOrigin = process.env.BACKEND_ORIGIN ?? "http://localhost:8081";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/api/v1/:path*", destination: `${backendOrigin}/v1/:path*` },
    ];
  },
  async redirects() {
    return [{ source: "/", destination: "/employees", permanent: false }];
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // P80 — cache pe rute:
  // • fragmentele JS/CSS au nume cu hash și sunt deja „immutable” (Next.js), deci nu se amestecă versiuni;
  // • HTML-ul paginilor este „no-store/no-cache” (dinamic), ca o pagină nouă să ceară fragmente noi;
  // • imaginile din /public nu au hash în nume: cache scurt, cu revalidare (max 1 zi), ca o schimbare să ajungă repede.
  async headers() {
    return [
      {
        source: "/:file(.*\\.(?:webp|jpg|png|svg|ico))",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, must-revalidate" }],
      },
    ];
  },
};

export default nextConfig;

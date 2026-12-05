import type { NextConfig } from "next";

// Configuración estática de Next.js para exportación compatible con GitHub Pages y dominios personalizados
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
};

export default nextConfig;

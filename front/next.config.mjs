/** @type {import('next').NextConfig} */

// El backend Django sirve las imágenes de productos y perfiles desde /media.
// Derivamos el patrón remoto de NEXT_PUBLIC_API_URL para no hardcodear hosts.
const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const { protocol, hostname, port } = new URL(backendUrl);

const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: protocol.replace(":", ""),
        hostname,
        port: port || "",
        pathname: "/media/**",
      },
    ],
  },
};

export default nextConfig;

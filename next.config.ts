import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Embedded Postgres, only used in development (see lib/db.ts).
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default nextConfig;

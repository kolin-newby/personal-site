import type { Config } from "@react-router/dev/config";
import { loadEnv } from "vite";
import { getArticlePaths } from "./src/prerender.server";

export default {
  appDirectory: "src",
  // Netlify serves static files, so every route is rendered at build time
  // instead of on a server: each static path, plus a page per published
  // article. Vite hasn't loaded .env yet here, so VITE_API_URL is read
  // directly.
  ssr: false,
  prerender: async ({ getStaticPaths }) => [
    ...getStaticPaths(),
    ...(await getArticlePaths(
      loadEnv("production", process.cwd(), "VITE_").VITE_API_URL ??
        "/api/graphql"
    ))
  ]
} satisfies Config;

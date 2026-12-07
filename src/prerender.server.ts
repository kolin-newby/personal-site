/// <reference types="node" />
import { createClient, type GraphQLClient } from "./api";
import { GetArticleSlugsDocument } from "./generated/graphql";

// The API as reached from Node: by route loaders while prerendering, and by
// react-router.config.ts to find the article paths to prerender. Imports here
// stay relative, since the config is loaded without the "@" alias.

// VITE_API_URL is relative in .env (the browser resolves it against the
// page). Here it's resolved against the API origin, falling back to Netlify's
// URL for the site itself, which proxies the API in production.
export const serverClient = (apiUrl: string) => {
  const endpoint = new URL(
    apiUrl,
    process.env.API_PROXY_TARGET || process.env.URL || "http://localhost:3000"
  ).toString();
  return {
    endpoint,
    // Node's fetch sends "node" as its User-Agent, which Cloudflare (in
    // front of Keystone) challenges with a 403, even through the /api proxy.
    client: createClient(endpoint, { "User-Agent": "personal-site-prerender" })
  };
};

// Failing the deploy keeps the last good version live. Locally the pages
// still work without the data (they fetch it in the browser), so a failed
// fetch only warns. Returns null there, or throws on Netlify/CI.
export const handlePrerenderFetchError = (
  endpoint: string,
  error: unknown
): null => {
  if (process.env.CI || process.env.NETLIFY) {
    console.error(`Prerender failed fetching ${endpoint}`);
    throw error;
  }
  console.warn(
    `Rendering without CMS data - couldn't fetch it from ${endpoint}.\n` +
      "Set API_PROXY_TARGET to the API origin to prerender with it.\n",
    error instanceof Error ? error.message : error
  );
  return null;
};

export const fetchArticleSlugs = async (client: GraphQLClient) => {
  const { articles } = await client.request(GetArticleSlugsDocument);
  return (articles ?? []).flatMap(({ slug }) => (slug ? [slug] : []));
};

// One path per published article. An article published after the build has
// no page until the site is built again.
export const getArticlePaths = async (apiUrl: string) => {
  const { endpoint, client } = serverClient(apiUrl);
  try {
    const slugs = await fetchArticleSlugs(client);
    return slugs.map((slug) => `/content/${slug}`);
  } catch (error) {
    handlePrerenderFetchError(endpoint, error);
    return [];
  }
};

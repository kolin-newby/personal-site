/// <reference types="node" />
import { QueryClient, dehydrate } from "@tanstack/react-query";
import { matchPath } from "react-router";
import { fetchSiteData, siteDataQueryKey } from "@/hooks/useGetSiteData";
import { articleQueryKey, fetchArticle } from "@/hooks/useGetArticle";
import { handlePrerenderFetchError, serverClient } from "./prerender.server";

// Called by the root loader, which runs at build time for every prerendered
// path (and on each request under `react-router dev`). Returns the query cache
// for the browser to hydrate from, so its first render matches the HTML: the
// site data, plus the article on an article's page.
//
// The article is fetched here rather than in its route's loader because
// React Router rejects a loader on a route with no prerendered paths, which
// is the article route whenever nothing is published.
export const getDehydratedPageData = async (pathname: string) => {
  const { endpoint, client } = serverClient(import.meta.env.VITE_API_URL);
  const queryClient = new QueryClient();
  const slug = matchPath("/content/:slug", pathname)?.params.slug;

  try {
    // fetchQuery, unlike prefetchQuery, throws when the request fails.
    await Promise.all([
      queryClient.fetchQuery({
        queryKey: siteDataQueryKey,
        queryFn: () => fetchSiteData(client)
      }),
      slug &&
        queryClient.fetchQuery({
          queryKey: articleQueryKey(slug),
          queryFn: () => fetchArticle(slug, client)
        })
    ]);
  } catch (error) {
    return handlePrerenderFetchError(endpoint, error);
  }

  return dehydrate(queryClient);
};

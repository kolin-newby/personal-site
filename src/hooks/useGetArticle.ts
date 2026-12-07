import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getClient, type GraphQLClient } from "@/api";
import { GetArticleDocument } from "@/generated/graphql";

// Shared with the prerender, which fills the cache under this key.
export const articleQueryKey = (slug: string) => ["article", slug];

// Null when no published article has this slug.
export const fetchArticle = async (
  slug: string,
  client: GraphQLClient = getClient()
) => {
  const { article } = await client.request(GetArticleDocument, { slug });
  return article;
};

export const useGetArticle = (slug: string) => {
  return useQuery({
    queryKey: articleQueryKey(slug),
    queryFn: () => fetchArticle(slug)
  });
};

// Starts fetching an article before it's opened, e.g. when its link is
// hovered. Only a full page load gets it from the prerender.
export const usePrefetchArticle = () => {
  const queryClient = useQueryClient();
  return (slug: string) =>
    queryClient.prefetchQuery({
      queryKey: articleQueryKey(slug),
      queryFn: () => fetchArticle(slug)
    });
};

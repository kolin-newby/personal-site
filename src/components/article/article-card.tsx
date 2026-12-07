import { Link } from "react-router";
import { KeywordList } from "@/components/article/keyword-list";
import { usePrefetchArticle } from "@/hooks/useGetArticle";
import { responsiveImage } from "@/common/image-url";
import { formatTimestamp } from "@/common/format-date";
import type { ArticleSummaryFragment } from "@/generated/graphql";

export const ArticleCard = ({
  article
}: {
  article: ArticleSummaryFragment;
}) => {
  const { title, slug, summary, publishedAt, coverImage, keywords } = article;
  const cover = coverImage?.image;
  const prefetchArticle = usePrefetchArticle();
  const prefetch = () => slug && prefetchArticle(slug);

  return (
    <article className="inset-card inset-card-shift relative flex flex-col gap-4 rounded-2xl p-4 sm:flex-row">
      {cover && (
        <img
          {...responsiveImage(cover.url)}
          sizes="(min-width: 640px) 192px, 100vw"
          width={cover.width}
          height={cover.height}
          alt={coverImage.altText ?? ""}
          loading="lazy"
          decoding="async"
          className="aspect-video w-full shrink-0 rounded-md object-cover sm:w-48"
        />
      )}
      <div className="flex min-w-0 flex-col gap-2">
        <h2 className="text-lg font-bold">
          {/* The overlay makes the whole card the link's click target. */}
          <Link
            to={`/content/${slug}`}
            onMouseEnter={prefetch}
            onFocus={prefetch}
            onTouchStart={prefetch}
            className="after:absolute after:inset-0 after:rounded-2xl hover:underline"
          >
            {title}
          </Link>
        </h2>
        {publishedAt && (
          <time dateTime={publishedAt} className="text-xs text-gray-600">
            {formatTimestamp(publishedAt)}
          </time>
        )}
        {summary && <p className="text-sm">{summary}</p>}
        <KeywordList keywords={keywords} />
      </div>
    </article>
  );
};

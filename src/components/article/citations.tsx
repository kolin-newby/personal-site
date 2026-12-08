import { createContext, useContext, useMemo, type ReactNode } from "react";
import { formatCalendarDay } from "@/common/format-date";
import { TextLink } from "@/components/common/text-link";
import type { CitedSource } from "./collect-citations";

const sourceAnchor = (n: number) => `source-${n}`;

const CitationNumbers = createContext<ReadonlyMap<string, number>>(new Map());

export const CitationProvider = ({
  sources,
  children
}: {
  sources: CitedSource[];
  children: ReactNode;
}) => {
  const numbers = useMemo(
    () => new Map(sources.map((source, i) => [source.id, i + 1])),
    [sources]
  );
  return <CitationNumbers value={numbers}>{children}</CitationNumbers>;
};

// "[2]", linking to the source's entry in the list at the end.
export const CitationMarker = ({ sourceId }: { sourceId: string }) => {
  const n = useContext(CitationNumbers).get(sourceId);
  if (n === undefined) return null;
  return (
    <sup className="ml-0.5">
      <a
        href={`#${sourceAnchor(n)}`}
        aria-label={`Source ${n}`}
        className="text-gray-600 hover:text-gray-900 hover:underline"
      >
        [{n}]
      </a>
    </sup>
  );
};

// Ends a citation part with a period, unless it already ends a sentence.
const sentence = (text: string) => (/[.!?]$/.test(text) ? text : `${text}.`);

// "Authors. Title. Publisher, Date. Accessed Date." - each part only if set.
export const SourceEntry = ({ source }: { source: CitedSource }) => {
  const { authors, title, url, publisher, publishedDate, accessedDate } =
    source;
  const published = [publisher, publishedDate && formatCalendarDay(publishedDate)]
    .filter(Boolean)
    .join(", ");
  const titleText = sentence(title || url || "Untitled");

  return (
    <>
      {authors && <>{sentence(authors)} </>}
      <cite>
        {url ? (
          <TextLink href={url}>{titleText}</TextLink>
        ) : (
          titleText
        )}
      </cite>
      {published && <> {sentence(published)}</>}
      {accessedDate && <> Accessed {formatCalendarDay(accessedDate)}.</>}
    </>
  );
};

// The numbered list the citation markers point to.
export const SourceList = ({ sources }: { sources: CitedSource[] }) => (
  <section aria-labelledby="sources-heading" className="mt-12">
    <h2 id="sources-heading" className="mb-4 text-xl font-bold">
      Sources
    </h2>
    <ol className="space-y-2 text-sm">
      {sources.map((source, i) => (
        <li
          key={source.id}
          id={sourceAnchor(i + 1)}
          className="flex scroll-mt-[calc(var(--nav-h)+1rem)] gap-2 target:bg-yellow-100"
        >
          <span className="shrink-0 text-gray-600">[{i + 1}]</span>
          <span>
            <SourceEntry source={source} />
          </span>
        </li>
      ))}
    </ol>
  </section>
);

// A pared-down article card for a source: no cover image or summary, just
// what the source is and who wrote it, with the whole card as its link.
const SourceCard = ({ source }: { source: CitedSource }) => {
  const { authors, title, url, publisher, publishedDate } = source;
  const titleText = title || url || "Untitled";
  const meta = [publisher, publishedDate && formatCalendarDay(publishedDate)]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="inset-card inset-card-shift relative flex h-full flex-col gap-1 rounded-2xl p-4">
      <h3 className="font-bold">
        <cite className="not-italic">
          {url ? (
            <TextLink
              href={url}
              plain
              // The overlay makes the whole card the link's click target.
              className="after:absolute after:inset-0 after:rounded-2xl hover:underline"
            >
              {titleText}
            </TextLink>
          ) : (
            titleText
          )}
        </cite>
      </h3>
      {authors && <p className="text-sm text-gray-700">{authors}</p>}
      {meta && <p className="text-xs text-gray-600">{meta}</p>}
    </article>
  );
};

export const FurtherReading = ({ sources }: { sources: CitedSource[] }) => (
  <section aria-labelledby="helpful-resources-heading" className="mt-10">
    <h2 id="helpful-resources-heading" className="mb-4 text-xl font-bold">
      Helpful Resources
    </h2>
    {/* As many 16rem-or-wider columns as fit, so one on a phone. min()
        keeps a lone column from overflowing a screen narrower than 16rem. */}
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-4">
      {sources.map((source) => (
        <li key={source.id}>
          <SourceCard source={source} />
        </li>
      ))}
    </ul>
  </section>
);

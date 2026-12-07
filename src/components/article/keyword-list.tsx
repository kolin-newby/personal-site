import { getGradientColor } from "@/common/gradient-color";
import type { ArticleSummaryFragment } from "@/generated/graphql";

// A palette index from the keyword's id, so a topic has the same color on
// every card and page, and the prerendered HTML matches the browser's.
const colorIndex = (id: string) => {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return Math.abs(hash);
};

export const KeywordList = ({
  keywords
}: {
  keywords: ArticleSummaryFragment["keywords"];
}) =>
  keywords?.length ? (
    <ul className="flex flex-wrap gap-2" aria-label="Topics">
      {keywords.map(({ id, name }) => (
        <li
          key={id}
          className={`${getGradientColor(colorIndex(id))} rounded-full px-3 py-0.5 text-xs text-gray-700 shadow`}
        >
          {name}
        </li>
      ))}
    </ul>
  ) : null;

import type { ReactNode } from "react";
import { Link } from "react-router";

const SITE_ORIGIN = "https://kolinnewby.dev";

// Colored and underlined, so a link reads as one inside a paragraph of gray
// text without relying on color alone.
const linkClass =
  "text-blue-700 underline decoration-blue-700/40 underline-offset-2 transition-colors hover:text-blue-900 hover:decoration-blue-900";

type Props = {
  href: string;
  children: ReactNode;
  className?: string;
  // Drops the inline-link styling, for a link that is styled as something
  // else, such as a card's title.
  plain?: boolean;
};

// A link within running text, such as an article's body or its sources.
// Links on this site navigate in the app; links elsewhere open in a new tab.
export const TextLink = ({ href, children, className, plain }: Props) => {
  const classes =
    [plain ? null : linkClass, className].filter(Boolean).join(" ") ||
    undefined;
  // Full URLs to this site are kept in the app like relative ones.
  const path = href.startsWith(SITE_ORIGIN)
    ? href.slice(SITE_ORIGIN.length) || "/"
    : href;

  if (path.startsWith("/")) {
    return (
      <Link to={path} className={classes}>
        {children}
      </Link>
    );
  }

  if (!/^https?:\/\//.test(path)) {
    // In-page anchors, mailto:, tel: and the like.
    return (
      <a href={path} className={classes}>
        {children}
      </a>
    );
  }

  return (
    <a href={path} target="_blank" rel="noopener noreferrer" className={classes}>
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
};

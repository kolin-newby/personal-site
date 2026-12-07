import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { getGradientColor } from "@/common/gradient-color";
import { PULL_SPRING, pullToward } from "@/common/cursor-pull";
import { usePrefersReducedMotion } from "@/common/use-media-query";
import type { ArticleSummaryFragment } from "@/generated/graphql";

// A palette index from the keyword's id, so a topic has the same color on
// every card and page, and the prerendered HTML matches the browser's.
const colorIndex = (id: string) => {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return Math.abs(hash);
};

// A topic whose gradient drifts toward the cursor, like the buttons'.
//
// On an article card the card's link covers the whole card, tags included,
// so the tag lets pointer events through to it (a click on a tag still opens
// the article) and instead watches the pointer over its enclosing <article>.
const Tag = ({ name, color }: { name: string | null; color: string }) => {
  const ref = useRef<HTMLLIElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, PULL_SPRING);
  const springY = useSpring(y, PULL_SPRING);

  useEffect(() => {
    const tag = ref.current;
    if (!tag || prefersReducedMotion) return;
    const scope = tag.closest("article") ?? tag.parentElement;
    if (!scope) return;

    const reset = () => {
      x.set(0);
      y.set(0);
    };
    const onMove = (e: PointerEvent) => {
      // Touch has no hover to follow.
      if (e.pointerType === "touch") return;
      const rect = tag.getBoundingClientRect();
      const over =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      if (!over) return reset();
      const pull = pullToward(rect, e.clientX, e.clientY);
      x.set(pull.x);
      y.set(pull.y);
    };

    scope.addEventListener("pointermove", onMove);
    scope.addEventListener("pointerleave", reset);
    return () => {
      scope.removeEventListener("pointermove", onMove);
      scope.removeEventListener("pointerleave", reset);
      reset();
    };
  }, [prefersReducedMotion, x, y]);

  return (
    <li
      ref={ref}
      className="pointer-events-none relative rounded-full px-3 py-0.5 text-xs text-gray-700"
    >
      <motion.span
        aria-hidden
        className={`absolute inset-0 rounded-full shadow ${color}`}
        style={{ x: springX, y: springY }}
      />
      <span className="relative">{name}</span>
    </li>
  );
};

export const KeywordList = ({
  keywords
}: {
  keywords: ArticleSummaryFragment["keywords"];
}) =>
  keywords?.length ? (
    <ul className="flex flex-wrap gap-2" aria-label="Topics">
      {keywords.map(({ id, name }) => (
        <Tag key={id} name={name} color={getGradientColor(colorIndex(id))} />
      ))}
    </ul>
  ) : null;

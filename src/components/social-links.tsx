import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import Button from "@/components/common/button";
import { CustomSvg } from "@/components/custom-svg";
import { getGradientColor } from "@/common/gradient-color";
import { usePrefersReducedMotion } from "@/common/use-media-query";
import type { SocialLinkFragment } from "@/generated/graphql";

type SocialLink = SocialLinkFragment & {
  children?: SocialLinkFragment[] | null;
};

// A download's file when it has one, else the link's URL.
const linkHref = ({ isDownload, downloadFile, url }: SocialLinkFragment) =>
  isDownload && downloadFile?.file?.url ? downloadFile.file.url : url;

const linkIcon = (link: SocialLinkFragment, size: number) =>
  link.icon?.svg?.file?.url ? (
    <CustomSvg source={link.icon.svg.file.url} size={size} />
  ) : null;

// Where the menu sits under its button: centered, unless the button is near
// a screen edge, where a centered menu would run off the screen.
type Align = "left" | "center" | "right";
const alignClasses: Record<Align, string> = {
  left: "left-0",
  center: "left-1/2 -translate-x-1/2",
  right: "right-0"
};

const alignFor = (el: HTMLElement): Align => {
  const rect = el.getBoundingClientRect();
  const center = rect.left + rect.width / 2;
  const third = window.innerWidth / 3;
  return center < third ? "left" : center > 2 * third ? "right" : "center";
};

// A social button that opens a list of its sub-links, such as the git sites.
// A disclosure (a button that shows a list of links) rather than an ARIA
// menu, since its items are plain links.
const SocialDropdown = ({
  link,
  touch
}: {
  link: SocialLink;
  touch: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const [align, setAlign] = useState<Align>("center");
  const wrapperRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const prefersReducedMotion = usePrefersReducedMotion();
  const children = link.children ?? [];

  const close = (returnFocus = false) => {
    setOpen(false);
    if (returnFocus) wrapperRef.current?.querySelector("button")?.focus();
  };

  // Closes on a press outside the dropdown.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const toggle = () => {
    if (!open && wrapperRef.current) setAlign(alignFor(wrapperRef.current));
    setOpen(!open);
  };

  return (
    <div
      ref={wrapperRef}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          close(true);
        }
      }}
      // Closes when focus moves to something outside the dropdown.
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <Button
        type="button"
        buttonText={link.label}
        touch={touch}
        aria-expanded={open}
        aria-controls={panelId}
        icon={linkIcon(link, 28)}
        trailingIcon={
          <ChevronDown
            aria-hidden
            size={16}
            className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          />
        }
        onClick={toggle}
      />
      <AnimatePresence>
        {open && (
          <motion.ul
            id={panelId}
            aria-label={link.label ?? undefined}
            className={`absolute top-full z-30 mt-0 flex min-w-max flex-col rounded-xl bg-white/85 p-1.5 text-sm shadow-lg backdrop-blur ${alignClasses[align]}`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.15 }}
          >
            {children.map((child, i) => {
              const href = linkHref(child);
              if (!href) return null;
              return (
                <li key={child.id}>
                  <a
                    href={href}
                    target={child.newTab ? "_blank" : undefined}
                    rel={child.newTab ? "noreferrer" : undefined}
                    download={
                      child.isDownload
                        ? (child.downloadValue ?? undefined)
                        : undefined
                    }
                    onClick={() => close()}
                    className="group relative flex items-center gap-2 rounded-lg px-3 py-2 outline-none"
                  >
                    {/* The same gradients as the buttons, shown on hover. */}
                    <span
                      aria-hidden
                      className={`pointer-events-none absolute inset-0 rounded-lg opacity-0 shadow transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 ${getGradientColor(i)}`}
                    />
                    <span className="relative flex items-center gap-2">
                      {linkIcon(child, 20)}
                      {child.label}
                      {child.newTab && (
                        <span className="sr-only"> (opens in a new tab)</span>
                      )}
                    </span>
                  </a>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
};

// The row of social links under the bio. A link with sub-links becomes a
// dropdown of them; any URL of its own is not shown.
export const SocialLinks = ({
  links,
  touch
}: {
  links: SocialLink[];
  touch: boolean;
}) => (
  <div className="mt-1 flex w-full items-center justify-between md:mt-2 md:justify-center">
    {links.map((link) =>
      link.children?.length ? (
        <SocialDropdown key={link.id} link={link} touch={touch} />
      ) : (
        <Button
          type="button"
          key={link.id}
          buttonText={link.label}
          aria-label={link.label || undefined}
          touch={touch}
          href={linkHref(link)}
          newTab={link.newTab}
          download={
            link.isDownload && link.downloadValue ? link.downloadValue : null
          }
          icon={linkIcon(link, 28)}
        />
      )
    )}
  </div>
);

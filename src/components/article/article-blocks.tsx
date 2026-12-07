import type { ReactNode } from "react";
import { responsiveImage } from "@/common/image-url";
import { CitationMarker } from "./citations";
import { hydratedSource } from "./collect-citations";

// Renderers for the component blocks in the Keystone schema's
// component-blocks.tsx (article-body.tsx keys them by the names there). Props are typed as stored,
// with relationships hydrated using each field's `selection` there. Fields
// added to a block later are undefined in older documents.

type Hydrated<Data> = {
  id: string;
  label: string | undefined;
  // Undefined once the related item has been deleted.
  data: Data | undefined;
};

type ImageData = {
  altText: string | null;
  image: { url: string; width: number; height: number } | null;
};

type FileData = {
  altText: string | null;
  file: { url: string; filename: string } | null;
};

type Placement = "inline" | "wide" | "full" | "left" | "right";

// The text column is the article body's width. Wide and full-bleed figures
// reach past it (only on large screens for wide, where there's room); floats
// sit beside the text from sm up and fill the column below that.
const placementClass: Record<Placement, string> = {
  inline: "my-8",
  wide: "my-8 lg:-mx-24",
  full: "my-8 ml-[calc(50%-50dvw)] w-dvw",
  left: "my-6 sm:float-left sm:mt-1 sm:mr-6 sm:w-1/2",
  right: "my-6 sm:float-right sm:mt-1 sm:ml-6 sm:w-1/2"
};

// Matches placementClass, for picking a resized image (see image-url.ts).
const placementSizes: Record<Placement, string> = {
  inline: "(min-width: 768px) 768px, 100vw",
  wide: "(min-width: 1024px) 960px, 100vw",
  full: "100vw",
  left: "(min-width: 640px) 384px, 100vw",
  right: "(min-width: 640px) 384px, 100vw"
};

const placementOf = (placement: Placement | undefined): Placement =>
  placement && placement in placementClass ? placement : "inline";

const Figure = ({
  placement,
  caption,
  children
}: {
  placement: Placement;
  caption: ReactNode;
  children: ReactNode;
}) => (
  <figure className={placementClass[placement]}>
    {children}
    {caption && (
      <figcaption
        className={`mt-2 text-sm text-gray-600${placement === "full" ? " px-4" : ""}`}
      >
        {caption}
      </figcaption>
    )}
  </figure>
);

const imageClass = (placement: Placement) =>
  `block h-auto w-full${placement === "full" ? "" : " rounded-md"}`;

type ImageBlockProps = {
  image: Hydrated<ImageData> | null;
  altOverride: string | undefined;
  placement: Placement | undefined;
  caption: ReactNode;
};

export const ImageBlock = ({ image, altOverride, placement, caption }: ImageBlockProps) => {
  const file = image?.data?.image;
  if (!file) return null;
  const where = placementOf(placement);
  return (
    <Figure placement={where} caption={caption}>
      <img
        {...responsiveImage(file.url)}
        sizes={placementSizes[where]}
        width={file.width}
        height={file.height}
        alt={altOverride || image.data?.altText || ""}
        loading="lazy"
        decoding="async"
        className={imageClass(where)}
      />
    </Figure>
  );
};

type GraphicBlockProps = {
  file: Hydrated<FileData> | null;
  altOverride: string | undefined;
  placement: Placement | undefined;
  caption: ReactNode;
};

// SVGs and other files the image CDN doesn't resize, so served as-is.
export const GraphicBlock = ({ file, altOverride, placement, caption }: GraphicBlockProps) => {
  const url = file?.data?.file?.url;
  if (!url) return null;
  const where = placementOf(placement);
  return (
    <Figure placement={where} caption={caption}>
      <img
        src={url}
        alt={altOverride || file.data?.altText || ""}
        loading="lazy"
        decoding="async"
        className={imageClass(where)}
      />
    </Figure>
  );
};

type GalleryBlockProps = {
  images: Hydrated<ImageData>[] | undefined;
  caption: ReactNode;
};

// "Image row": one row of images at a shared height, scrolling sideways
// when they don't fit.
export const GalleryBlock = ({ images, caption }: GalleryBlockProps) => {
  const shown = (images ?? []).flatMap((item) =>
    item.data?.image ? [{ id: item.id, ...item.data, image: item.data.image }] : []
  );
  if (!shown.length) return null;
  return (
    <Figure placement="wide" caption={caption}>
      <div className="flex gap-2 overflow-x-auto">
        {shown.map(({ id, image, altText }) => (
          <img
            key={id}
            {...responsiveImage(image.url)}
            sizes="(min-width: 640px) 512px, 80vw"
            width={image.width}
            height={image.height}
            alt={altText ?? ""}
            loading="lazy"
            decoding="async"
            className="h-48 w-auto shrink-0 rounded-md object-cover sm:h-64"
          />
        ))}
      </div>
    </Figure>
  );
};

type SourcedQuoteProps = {
  content: ReactNode;
  source: Hydrated<Record<string, unknown>> | null;
  locator: string | undefined;
};

// A quoted passage, attributed to a Source it also cites.
export const SourcedQuote = ({ content, source, locator }: SourcedQuoteProps) => {
  const cited = hydratedSource(source);
  const attribution = [cited?.title ?? source?.label, locator]
    .filter(Boolean)
    .join(", ");
  return (
    <figure className="my-8">
      <blockquote>{content}</blockquote>
      {(attribution || cited) && (
        <figcaption className="mt-2 pl-5 text-sm text-gray-600">
          {attribution && <>— {attribution}</>}
          {cited && <CitationMarker sourceId={cited.id} />}
        </figcaption>
      )}
    </figure>
  );
};

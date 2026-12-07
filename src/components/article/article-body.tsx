import { useMemo } from "react";
import {
  renderDocumentNodes,
  type Element as DocumentElement,
  type RenderOptions
} from "@/components/document-renderer";
import { TextLink } from "@/components/common/text-link";
import type { SourceDetailsFragment } from "@/generated/graphql";
import {
  GalleryBlock,
  GraphicBlock,
  ImageBlock,
  SourcedQuote
} from "./article-blocks";
import {
  CitationMarker,
  CitationProvider,
  FurtherReading,
  SourceList
} from "./citations";
import { collectCitations } from "./collect-citations";

const renderOptions: RenderOptions = {
  // Keyed by the block names in the Keystone schema's component-blocks.tsx.
  componentBlocks: {
    image: ImageBlock,
    graphic: GraphicBlock,
    gallery: GalleryBlock,
    sourcedQuote: SourcedQuote
  },
  renderers: {
    inline: {
      link: TextLink,
      relationship: ({ relationship, data }) =>
        relationship === "citation" && data ? (
          <CitationMarker sourceId={data.id} />
        ) : (
          <span>{data?.label}</span>
        )
    },
    block: {
      // The article title is the page's h1, so the content's headings start
      // a level below it.
      heading: ({ level, children, textAlign }) => {
        const Heading = `h${Math.min(level + 1, 6)}` as "h2";
        return <Heading style={{ textAlign }}>{children}</Heading>;
      }
    }
  }
};

type Props = {
  document: DocumentElement[];
  furtherReading: SourceDetailsFragment[];
};

export const ArticleBody = ({ document, furtherReading }: Props) => {
  const sources = useMemo(() => collectCitations(document), [document]);
  // Further reading is meant for sources not cited inline, but skip any
  // that are anyway rather than list them twice.
  const uncited = furtherReading.filter(
    ({ id }) => !sources.some((source) => source.id === id)
  );

  return (
    <CitationProvider sources={sources}>
      {/* flow-root keeps floated figures inside the body. */}
      <div className="article-body flow-root">
        {renderDocumentNodes(document, renderOptions)}
      </div>
      {sources.length > 0 && <SourceList sources={sources} />}
      {uncited.length > 0 && <FurtherReading sources={uncited} />}
    </CitationProvider>
  );
};

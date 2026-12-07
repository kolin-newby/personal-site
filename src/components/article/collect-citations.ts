import {
  isText,
  type Node,
  type RelationshipData
} from "@/components/document-renderer";
import type { SourceDetailsFragment } from "@/generated/graphql";

// A source as an article's content carries it: whichever fields the
// `selection` that hydrated it asked for. Inline citations select more of
// them than sourced quotes do.
export type CitedSource = Partial<Omit<SourceDetailsFragment, "id">> & {
  id: string;
};

// The source a hydrated relationship points to, or undefined if there's none
// or it has since been deleted (Keystone then leaves `data` undefined).
export const hydratedSource = (
  relationship: RelationshipData | null | undefined
): CitedSource | undefined =>
  relationship?.data ? { ...relationship.data, id: relationship.id } : undefined;

// Inline relationships live in the document JSON rather than as a database
// relation, so the sources an article cites come from walking its content:
// inline citations and sourced quotes, numbered in order of first
// appearance. A source cited both ways keeps the fields of each.
export const collectCitations = (document: Node[]): CitedSource[] => {
  const sources = new Map<string, CitedSource>();
  const add = (source: CitedSource | undefined) => {
    if (source) sources.set(source.id, { ...sources.get(source.id), ...source });
  };
  const visit = (node: Node) => {
    if (isText(node)) return;
    if (node.type === "relationship" && node.relationship === "citation") {
      add(hydratedSource(node.data as RelationshipData | null));
    }
    if (node.type === "component-block" && node.component === "sourcedQuote") {
      const props = node.props as { source?: RelationshipData | null };
      add(hydratedSource(props?.source));
    }
    node.children?.forEach(visit);
  };
  document.forEach(visit);
  return [...sources.values()];
};

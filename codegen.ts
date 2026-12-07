import type { CodegenConfig } from "@graphql-codegen/cli";

// Same variable as `npm run dev:prod` and the prerender: set it to read the
// schema from another API origin instead of a locally running one.
const apiOrigin = process.env.API_PROXY_TARGET || "http://localhost:3000";

// The production API turns introspection off, so it can't serve the schema.
// Set GRAPHQL_SCHEMA to the Keystone repo's schema.graphql (or any other
// schema file or URL) to generate without running Keystone locally.
const schema = process.env.GRAPHQL_SCHEMA || `${apiOrigin}/api/graphql`;

const config: CodegenConfig = {
  schema,
  documents: ["src/**/*.ts", "src/**/*.tsx", "src/**/*.graphql"],
  generates: {
    "src/generated/graphql.ts": {
      plugins: [
        "typescript",
        "typescript-operations",
        "typed-document-node",
      ],
      config: {
        useTypeImports: true,
        // Both arrive as ISO 8601 strings: DateTime with a time, CalendarDay
        // a date alone (YYYY-MM-DD).
        scalars: {
          DateTime: "string",
          CalendarDay: "string",
        },
      },
    },
  },
};

export default config;

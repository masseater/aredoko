import type { SearchResult } from "aredoko-protocol";

import { KIND_LABELS } from "#/asset/asset-kinds.ts";

export const originOf = ({
  kind,
  packageName,
}: Pick<typeof SearchResult.Type, "kind" | "packageName">): string =>
  `${KIND_LABELS[kind]}・${packageName}`;

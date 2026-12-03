import type { SearchResult } from "aredoko-protocol";

import { KIND_LABELS } from "#/entities/asset/config/asset-kinds.ts";

export const originOf = ({
  kind,
  packageName,
}: Pick<typeof SearchResult.Type, "kind" | "packageName">): string =>
  `${KIND_LABELS[kind]}・${packageName}`;

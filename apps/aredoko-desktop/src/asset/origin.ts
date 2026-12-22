import type { searchResultSchema } from "aredoko-protocol";

import { KIND_LABELS } from "#/asset/asset-kinds.ts";

export const originOf = ({
  kind,
  packageName,
}: Pick<ReturnType<typeof searchResultSchema>["Type"], "kind" | "packageName">): string =>
  `${KIND_LABELS[kind]}・${packageName}`;

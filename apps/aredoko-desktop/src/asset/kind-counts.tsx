import type { summarySchema } from "aredoko-protocol";
import { Array, pipe } from "effect";
import type { ReactNode } from "react";

import { KIND_LABELS } from "#/asset/asset-kinds.ts";
import { Badge } from "#/ui/index.ts";

export const KindCounts = ({
  counts,
}: Readonly<{ counts: ReturnType<typeof summarySchema>["Type"]["counts"] }>): ReactNode => (
  <div className="flex flex-wrap gap-1.5">
    {pipe(
      counts,
      Array.filter(({ kind }) => kind !== "other"),
      Array.map(({ kind, count }) => (
        <Badge key={kind} variant="secondary">{`${KIND_LABELS[kind]} ${count.toString()}`}</Badge>
      )),
    )}
  </div>
);

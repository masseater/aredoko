import type { sourceSchema } from "aredoko-protocol";
import { Option } from "effect";
import type { ReactNode } from "react";

import type { NamedFolder } from "#/manage-sources/queries.ts";
import { Badge } from "#/ui/index.ts";

/** @hime5 aredoko-desktop.source-name.kind-labels */
const KIND_LABELS: Readonly<Record<ReturnType<typeof sourceSchema>["Type"]["kind"], string>> = {
  folder: "フォルダ",
  project: "Unity プロジェクト",
};

export const SourceName = ({
  source,
  named,
}: Readonly<{
  source: ReturnType<typeof sourceSchema>["Type"];
  named: Option.Option<NamedFolder>;
}>): ReactNode => {
  if (Option.isSome(named)) {
    return (
      <span className="min-w-0 flex-1 truncate text-sm font-medium" title={source.path}>
        {named.value.name}
      </span>
    );
  }
  return (
    <>
      <Badge variant="secondary">{KIND_LABELS[source.kind]}</Badge>
      <span className="min-w-0 flex-1 truncate text-sm" title={source.path}>
        {source.path}
      </span>
    </>
  );
};

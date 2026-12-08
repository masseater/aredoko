import { Array, pipe } from "effect";
import type { ReactNode } from "react";

import { useFolderName, useSources } from "#/manage-sources/queries.ts";
import { Loading, Notice } from "#/ui/index.ts";

import { SourceRow } from "./source-row.tsx";

export const SourceList = (): ReactNode => {
  const sources = useSources();
  const nameOf = useFolderName();
  if (sources.isPending) {
    return <Loading />;
  }
  if (sources.isError) {
    return <Notice tone="error">{sources.error.message}</Notice>;
  }
  return (
    <ul className="flex flex-col gap-1" role="list">
      {pipe(
        sources.data,
        Array.map((source) => (
          <SourceRow key={source.id} source={source} named={nameOf(source.path)} />
        )),
      )}
    </ul>
  );
};

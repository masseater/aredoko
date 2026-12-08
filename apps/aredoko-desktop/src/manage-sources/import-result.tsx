import { CircleAlert, CircleCheck } from "lucide-react";
import type { ReactNode } from "react";

import { useLastImport } from "#/manage-sources/queries.ts";
import { Notice } from "#/ui/index.ts";

/** @hime5 aredoko-desktop.import-result.nothing */
const NOTHING = "取り込めるアセットがありませんでした";

/** @hime5 aredoko-desktop.import-result.none-placed */
const NONE_PLACED = 0;

export const ImportResult = (): ReactNode => {
  const last = useLastImport();
  if (last.status === "failed") {
    return (
      <Notice tone="error" size="xs">
        <CircleAlert />
        {last.message}
      </Notice>
    );
  }
  if (last.status !== "placed") {
    return false;
  }
  if (last.packages === NONE_PLACED) {
    return (
      <Notice size="xs">
        <CircleAlert />
        {NOTHING}
      </Notice>
    );
  }
  return (
    <Notice size="xs">
      <CircleCheck />
      {`${last.packages.toString()} 個を取り込みました`}
    </Notice>
  );
};

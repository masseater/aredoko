import { useCallback } from "react";
import type { ReactNode } from "react";

import { subscribeDrops } from "#/manage-sources/drop-events.ts";
import { useSetDragOver } from "#/manage-sources/drop-state.ts";
import { useImportFiles } from "#/manage-sources/queries.ts";

import { DropOverlay } from "./drop-overlay.tsx";

export const DropZone = ({ children }: Readonly<{ children: ReactNode }>): ReactNode => {
  const setDragOver = useSetDragOver();
  const { mutate: importFiles } = useImportFiles();
  const listen = useCallback(
    () => subscribeDrops({ onHover: setDragOver, onDrop: importFiles }),
    [setDragOver, importFiles],
  );
  return (
    <div ref={listen} className="relative flex min-h-0 flex-1 flex-col">
      {children}
      <DropOverlay />
    </div>
  );
};

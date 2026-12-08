import type { ReactNode } from "react";

import { IndexingProgress } from "#/follow-indexing/index.ts";
import { Notice } from "#/ui/index.ts";

export const NothingFound = ({ text }: Readonly<{ text: string }>): ReactNode => (
  <div className="flex flex-col gap-2">
    <Notice>{text}</Notice>
    <IndexingProgress size="sm" />
  </div>
);

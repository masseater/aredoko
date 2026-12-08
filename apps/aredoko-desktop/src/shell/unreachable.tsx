import type { ReactNode } from "react";

import { RevealLogButton } from "#/reveal-server-log/index.ts";

/** @hime5 aredoko-desktop.unreachable.unreachable */
const UNREACHABLE = "接続できません";

export const Unreachable = (): ReactNode => (
  <div className="flex items-center gap-2 text-xs">
    <p className="text-destructive font-medium">{UNREACHABLE}</p>
    <RevealLogButton />
  </div>
);

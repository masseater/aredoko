import type { packageSchema } from "aredoko-protocol";
import type { ReactNode } from "react";

import { BoothBody } from "./booth-body.tsx";

/** @hime5 aredoko-desktop.booth-section.title */
const TITLE = "BOOTH";

export const BoothSection = ({
  item,
}: Readonly<{ item: ReturnType<typeof packageSchema>["Type"] }>): ReactNode => (
  <section className="flex flex-col gap-2">
    <h4 className="text-sm font-medium">{TITLE}</h4>
    <BoothBody item={item} />
  </section>
);

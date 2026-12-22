import type { packageSchema } from "aredoko-protocol";
import type { ReactNode } from "react";

import { OpenerButton } from "#/ui/index.ts";

export const PackageHeader = ({
  item,
}: Readonly<{ item: ReturnType<typeof packageSchema>["Type"] }>): ReactNode => (
  <header className="flex flex-col gap-2">
    <h3 className="text-lg font-semibold break-all">{item.name}</h3>
    <p className="text-muted-foreground text-xs break-all">{item.path}</p>
    <OpenerButton opens="reveal" target={item.path} />
  </header>
);

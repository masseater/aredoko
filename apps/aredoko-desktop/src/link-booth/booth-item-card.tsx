import type { boothItemSchema } from "aredoko-protocol";
import type { ReactNode } from "react";

import { OpenerButton } from "#/ui/index.ts";

export const BoothItemCard = ({
  item,
}: Readonly<{ item: ReturnType<typeof boothItemSchema>["Type"] }>): ReactNode => (
  <div className="flex flex-col gap-2 rounded-lg border p-4">
    <p className="text-sm font-medium">{item.name}</p>
    <p className="text-muted-foreground text-xs">{`${item.shop}・${item.price}`}</p>
    <OpenerButton opens="booth" target={item.url} />
  </div>
);

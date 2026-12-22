import type { packageSchema } from "aredoko-protocol";
import type { ReactNode } from "react";

import { BoothItemCard } from "./booth-item-card.tsx";
import { BoothLinkForm } from "./booth-link-form.tsx";

export const BoothBody = ({
  item,
}: Readonly<{ item: ReturnType<typeof packageSchema>["Type"] }>): ReactNode => {
  if (item.booth === null) {
    return <BoothLinkForm packageId={item.id} />;
  }
  return <BoothItemCard item={item.booth} />;
};

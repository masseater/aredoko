import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";

import { useShowOthers } from "#/asset/index.ts";
import { ActionButton } from "#/ui/index.ts";

/** @hime5 aredoko-desktop.show-others-button.show-labels */
const SHOW_LABELS = { true: "近いものを見る", false: "ほかの候補を見る" } as const;

export const ShowOthersButton = ({
  nothingClose,
}: Readonly<{ nothingClose: boolean }>): ReactNode => {
  const show = useShowOthers();
  const label = SHOW_LABELS[`${nothingClose}`];
  return (
    <ActionButton onClick={show}>
      <ChevronDown />
      {label}
    </ActionButton>
  );
};

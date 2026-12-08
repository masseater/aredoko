import { Package } from "lucide-react";
import { useCallback } from "react";
import type { ReactNode } from "react";

import { useShowPackage } from "#/asset/index.ts";
import { ActionButton } from "#/ui/index.ts";

/** @hime5 aredoko-desktop.show-package-button.label */
const LABEL = "パッケージを表示";

export const ShowPackageButton = ({ id }: Readonly<{ id: number }>): ReactNode => {
  const showPackage = useShowPackage();
  const onClick = useCallback(() => {
    showPackage(id);
  }, [showPackage, id]);
  return (
    <ActionButton onClick={onClick}>
      <Package />
      {LABEL}
    </ActionButton>
  );
};

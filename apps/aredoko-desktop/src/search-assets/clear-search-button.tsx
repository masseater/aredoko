import { Button } from "@r_masseater/masseater-utils/ui/button";
import { X } from "lucide-react";
import type { ReactNode } from "react";

import { useClearSearch, useDraft, useQueryText } from "#/asset/index.ts";

/** @hime5 aredoko-desktop.clear-search-button.label */
const LABEL = "検索をやめる";

export const ClearSearchButton = (): ReactNode => {
  const clear = useClearSearch();
  const draft = useDraft();
  const query = useQueryText();
  if (draft === "" && query === "") {
    return false;
  }
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={LABEL}
      title={LABEL}
      onClick={clear}
    >
      <X />
    </Button>
  );
};

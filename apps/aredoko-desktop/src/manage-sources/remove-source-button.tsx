import { Button } from "@r_masseater/masseater-utils/ui/button";
import { Trash2 } from "lucide-react";
import { useCallback } from "react";
import type { ReactNode } from "react";

import { useRemoveSource } from "#/manage-sources/queries.ts";

/** @hime5 aredoko-desktop.remove-source-button.label */
const LABEL = "登録を外す";

export const RemoveSourceButton = ({ id }: Readonly<{ id: number }>): ReactNode => {
  const remove = useRemoveSource();
  const { mutate } = remove;
  const onClick = useCallback(() => {
    mutate(id);
  }, [mutate, id]);
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={LABEL}
      title={LABEL}
      onClick={onClick}
      disabled={remove.isPending}
    >
      <Trash2 />
    </Button>
  );
};

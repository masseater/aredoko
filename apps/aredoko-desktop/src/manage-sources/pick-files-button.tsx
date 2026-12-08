import { Button } from "@r_masseater/masseater-utils/ui/button";
import { FilePlus } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { usePickThen } from "#/manage-sources/pick-then.ts";
import { pickFiles } from "#/manage-sources/pickers.ts";
import { useImportFiles } from "#/manage-sources/queries.ts";

/** @hime5 aredoko-desktop.pick-files-button.label */
const LABEL = "ファイルを取り込む";

export const PickFilesButton = ({
  size = "default",
  variant = "default",
}: Readonly<{
  size?: ComponentProps<typeof Button>["size"];
  variant?: ComponentProps<typeof Button>["variant"];
}>): ReactNode => {
  const { mutate, isPending } = useImportFiles();
  const { onClick, busy } = usePickThen({ pick: pickFiles, onPicked: mutate, pending: isPending });
  return (
    <Button size={size} variant={variant} onClick={onClick} disabled={busy}>
      <FilePlus />
      {LABEL}
    </Button>
  );
};

import { Button } from "@r_masseater/masseater-utils/ui/button";
import { FolderPlus } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { usePickThen } from "#/manage-sources/pick-then.ts";
import { pickFolder } from "#/manage-sources/pickers.ts";
import { useAddFolder } from "#/manage-sources/queries.ts";

/** @hime5 aredoko-desktop.add-folder-button.label */
const LABEL = "フォルダを登録";

export const AddFolderButton = ({
  size = "default",
}: Readonly<{ size?: ComponentProps<typeof Button>["size"] }>): ReactNode => {
  const { mutate, isPending } = useAddFolder();
  const { onClick, busy } = usePickThen({ pick: pickFolder, onPicked: mutate, pending: isPending });
  return (
    <Button variant="outline" size={size} onClick={onClick} disabled={busy}>
      <FolderPlus />
      {LABEL}
    </Button>
  );
};

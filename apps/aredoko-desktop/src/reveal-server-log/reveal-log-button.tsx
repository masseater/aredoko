import { Button } from "@r_masseater/masseater-utils/ui/button";
import { useMutation } from "@tanstack/react-query";
import { FileText } from "lucide-react";
import { useCallback } from "react";
import type { ReactNode } from "react";

import { revealServerLog } from "#/reveal-server-log/server-log.ts";

/** @hime5 aredoko-desktop.reveal-log-button.label */
const LABEL = "ログを表示";

export const RevealLogButton = (): ReactNode => {
  const { mutate } = useMutation({ mutationFn: revealServerLog });
  const onClick = useCallback(() => {
    mutate();
  }, [mutate]);
  return (
    <Button variant="outline" size="sm" onClick={onClick}>
      <FileText />
      {LABEL}
    </Button>
  );
};

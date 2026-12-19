import { Button } from "@r_masseater/react-ui/button";
import type { ReactNode } from "react";

export const ActionButton = ({
  onClick,
  children,
}: Readonly<{ onClick: () => void; children: ReactNode }>): ReactNode => (
  <Button variant="outline" size="sm" className="self-start" onClick={onClick}>
    {children}
  </Button>
);

import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

/** @stability experimental */
export const Badge = <Msg>(
  html: Html.H<Msg>,
  variant: "secondary" | "outline",
  text: string,
): View.Content<Msg> => html.span.class("badge", `badge-${variant}`).children(text);

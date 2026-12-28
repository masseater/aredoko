import { Button } from "@r_masseater/dorvelin";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import type { IconNode } from "lucide";

import { Icon } from "./icon.ts";

type Action<Msg> = Readonly<{ icon: IconNode; label: string; onPress: Msg }>;

/** @stability experimental */
export const ActionButton = <Msg>(
  html: Html.H<Msg>,
  { icon, label, onPress }: Action<Msg>,
): View.Content<Msg> =>
  Button(html, {
    element: html.button
      .class("button", "button-outline", "button-sm", "at-start")
      .children(Icon(html, icon), label),
    onPress,
  });

import { Button } from "@r_masseater/dorvelin";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import type { IconNode } from "lucide";

import { Icon } from "#/ui/index.ts";

type Add<Msg> = Readonly<{ icon: IconNode; label: string; disabled: boolean; onPress: Msg }>;

/** @stability experimental */
export const AddButton = <Msg>(
  html: Html.H<Msg>,
  { icon, label, disabled, onPress }: Add<Msg>,
  stacked: boolean,
): View.Content<Msg> =>
  Button(html, {
    element: html.button
      .class("button", "button-outline", stacked && "button-lg")
      .children(Icon(html, icon), label),
    props: { disabled },
    onPress,
  });

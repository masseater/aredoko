import type { DragDropEvent } from "@tauri-apps/api/webview";
import { Schema, Stream } from "effect";
import { Subscription, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { PackagePlus } from "lucide";

import { Imports, ImportsMessage, droppedFiles } from "#/manage-sources/index.ts";
import { Icon } from "#/ui/index.ts";

import { FindBar } from "./find-bar.ts";
import { DROP_HERE } from "./first-import.ts";
import { HomeBody } from "./home-body.ts";

/** @hime5 aredoko-desktop.home-page.message */
const HomeMessage = UiSchema.TaggedEnum({
  Hovered: { over: Schema.Boolean },
  DroppedFiles: { paths: Schema.Array(Schema.String) },
});

const heard = (event: DragDropEvent): typeof HomeMessage.Type => {
  if (event.type === "drop") {
    return HomeMessage.DroppedFiles({ paths: event.paths });
  }
  return HomeMessage.Hovered({ over: event.type !== "leave" });
};

/** @stability experimental */
export const HomePage = Html.component({
  name: "HomePage",
  model: Schema.Struct({ over: Schema.Boolean }),
  message: HomeMessage,
  reads: { last: Imports },
}).make({
  init: () => ({ over: false }),
  update: {
    Hovered: (step, { over }) => step.evolve({ over }),
    DroppedFiles: (step, { paths }) =>
      step.evolve({ over: false }).send(Imports, ImportsMessage.GaveFiles({ paths })),
  },
  subscriptions: () => [Subscription.make("dropped-files", droppedFiles.pipe(Stream.map(heard)))],
  view: (html, { over }) => {
    const overlay = html.div
      .class("drop-overlay")
      .children(Icon(html, PackagePlus, "icon-drop"), html.p.class("body").children(DROP_HERE));
    return html.section
      .class("home")
      .children(
        FindBar(html, {}),
        html.div.class("drop-zone").children(HomeBody(html, {}), over && overlay),
      );
  },
});

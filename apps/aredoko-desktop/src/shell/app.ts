import { Button } from "@r_masseater/dorvelin";
import { Boolean as Bool, Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Settings } from "lucide";

import { HomePage } from "#/home/index.ts";
import { SettingsPage } from "#/settings/index.ts";
import { Icon } from "#/ui/index.ts";

import { PROVIDERS } from "./providers.ts";
import { ServerStatus } from "./server-status.ts";

/** @hime5 aredoko-desktop.app.title */
const TITLE = "aredoko";

/** @hime5 aredoko-desktop.app.settings */
const SETTINGS = "設定";

/** @hime5 aredoko-desktop.app.message */
const AppMessage = UiSchema.TaggedEnum({ PressedSettings: {} });

/** @stability experimental */
export const App = Html.component({
  name: "App",
  model: Schema.Struct({ settingsOpen: Schema.Boolean }),
  message: AppMessage,
})
  .make({
    init: () => ({ settingsOpen: false }),
    update: {
      PressedSettings: (step) => step.evolve({ settingsOpen: !step.model.settingsOpen }),
    },
    view: (html, { settingsOpen }) => {
      const settings = html.button
        .class(
          "button",
          "button-icon",
          settingsOpen && "button-secondary",
          !settingsOpen && "button-ghost",
        )
        .attrs({
          "aria-label": SETTINGS,
          "aria-pressed": `${settingsOpen}`,
          title: SETTINGS,
        })
        .children(Icon(html, Settings));
      const toggle = Button(html, { element: settings, onPress: AppMessage.PressedSettings() });
      const header = html.header
        .class("header")
        .children(
          html.h1.class("title").children(TITLE),
          html.div.class("header-end").children(ServerStatus(html, {}), toggle),
        );
      const page = Bool.match(settingsOpen, {
        onTrue: () => SettingsPage(html, {}),
        onFalse: () => HomePage(html, {}),
      });
      return html.div.class("app").children(header, html.main.class("main").children(page));
    },
  })
  .pipe(Component.provide(PROVIDERS));

import { Switch } from "@r_masseater/dorvelin";
import { Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Command, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";

import { LoadAutostart } from "./load-autostart.ts";
import { SetAutostart } from "./set-autostart.ts";

/** @hime5 aredoko-desktop.autostart-setting.id */
const ID = "autostart";

/** @hime5 aredoko-desktop.autostart-setting.label */
const LABEL = "Windows へのサインイン時に起動する";

/** @hime5 aredoko-desktop.autostart-setting.message */
const AutostartMessage = UiSchema.TaggedEnum({
  Toggled: { enabled: Schema.Boolean },
  EndedToggle: {},
});

/** @stability experimental */
export const AutostartSetting = Html.component({
  name: "AutostartSetting",
  model: Schema.Struct({}),
  message: AutostartMessage,
  queries: { autostart: { query: LoadAutostart, args: () => ({}) } },
}).make({
  init: () => ({}),
  update: {
    Toggled: (step, { enabled }) =>
      step.run(
        SetAutostart.make({ enabled }).pipe(
          Command.match({
            onSuccess: () => AutostartMessage.EndedToggle(),
            onFailure: () => AutostartMessage.EndedToggle(),
          }),
          Command.afterRefetch("Infinity"),
        ),
      ),
    EndedToggle: (step) => step.model,
  },
  view: (html) => {
    const { autostart } = html.queries;
    const control = Switch(html, {
      props: {
        checked: AsyncResult.getOrElse(autostart, () => false),
        disabled: !AsyncResult.isSuccess(autostart) || html.isRunning(SetAutostart),
      },
      onToggle: ({ checked: enabled }) => AutostartMessage.Toggled({ enabled }),
      view: (parts) =>
        parts
          .root(html.button.class("switch").id(ID))
          .children(parts.thumb(html.span.class("switch-thumb"))),
    });
    return html.div
      .class("setting")
      .children(html.label.class("body", "strong").attr("for", ID).children(LABEL), control);
  },
});

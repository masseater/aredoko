import { Option, Schema, pipe } from "effect";
import { Command, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { ExternalLink, FolderSearch } from "lucide";

import { ActionButton } from "./action-button.ts";
import { Notice } from "./notice.ts";
import { OpenTarget, TargetSchema } from "./open-target.ts";

const lookOf = TargetSchema.match({
  Booth: () => ({ icon: ExternalLink, label: "BOOTH の商品ページを開く" }),
  File: () => ({ icon: ExternalLink, label: "ファイルを開く" }),
  Folder: () => ({ icon: FolderSearch, label: "エクスプローラーで表示" }),
});

/** @hime5 aredoko-desktop.opener-button.message */
const OpenerMessage = UiSchema.TaggedEnum({
  PressedOpen: {},
  Opened: {},
  RefusedOpen: { message: Schema.String },
});

/** @stability experimental */
export const OpenerButton = Html.component({
  name: "OpenerButton",
  props: Schema.Struct({ target: TargetSchema }),
  model: Schema.Struct({ refusal: Schema.Option(Schema.String) }),
  message: OpenerMessage,
}).make({
  init: () => ({ refusal: Option.none() }),
  update: {
    PressedOpen: (step) => {
      const opening = OpenTarget.make(step.props).pipe(
        Command.match({
          onSuccess: () => OpenerMessage.Opened(),
          onFailure: ({ message }) => OpenerMessage.RefusedOpen({ message }),
        }),
      );
      return step.evolve({ refusal: Option.none() }).run(opening);
    },
    Opened: (step) => step.model,
    RefusedOpen: (step, { message }) => step.evolve({ refusal: Option.some(message) }),
  },
  view: (html, { refusal }) => {
    const { icon, label } = lookOf(html.props.target);
    return html.div.class("stack-2").children(
      ActionButton(html, { icon, label, onPress: OpenerMessage.PressedOpen() }),
      pipe(
        refusal,
        Option.map((message) => Notice(html, { tone: "error", small: true }, message)),
        Option.toArray,
      ),
    );
  },
});

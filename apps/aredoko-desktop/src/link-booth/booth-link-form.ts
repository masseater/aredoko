import { Button } from "@r_masseater/dorvelin";
import { Option, Schema, pipe } from "effect";
import { Command, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";

import { BoothDraft, BoothDraftMessage } from "./booth-draft.ts";
import { LinkBooth } from "./link-booth.ts";

/** @hime5 aredoko-desktop.booth-link-form.placeholder */
const PLACEHOLDER = "https://booth.pm/ja/items/…";

/** @hime5 aredoko-desktop.booth-link-form.label */
const LABEL = "BOOTH の商品ページの URL";

/** @hime5 aredoko-desktop.booth-link-form.submit */
const SUBMIT = "紐づける";

/** @hime5 aredoko-desktop.booth-link-form.message */
const LinkMessage = UiSchema.TaggedEnum({
  UpdatedUrl: { url: Schema.String },
  SubmittedUrl: {},
  Linked: {},
  FailedLink: { message: Schema.String },
});

const urlOf = (draft: Readonly<{ packageId: number; url: string }>, packageId: number): string => {
  if (draft.packageId === packageId) {
    return draft.url;
  }
  return "";
};

/** @stability experimental */
export const BoothLinkForm = Html.component({
  name: "BoothLinkForm",
  props: Schema.Struct({ packageId: Schema.Int }),
  model: Schema.Struct({ failure: Schema.Option(Schema.String) }),
  message: LinkMessage,
  reads: { draft: BoothDraft },
}).make({
  init: () => ({ failure: Option.none() }),
  update: {
    UpdatedUrl: (step, { url }) =>
      step.send(BoothDraft, BoothDraftMessage.EditedUrl({ packageId: step.props.packageId, url })),
    SubmittedUrl: (step) => {
      const { packageId } = step.props;
      const linking = LinkBooth.make({ packageId, url: urlOf(step.reads.draft, packageId) }).pipe(
        Command.match({
          onSuccess: () => LinkMessage.Linked(),
          onFailure: ({ message }) => LinkMessage.FailedLink({ message }),
        }),
        Command.afterRefetch("Infinity"),
      );
      return step.evolve({ failure: Option.none() }).run(linking);
    },
    Linked: (step) => step.model,
    FailedLink: (step, { message }) => step.evolve({ failure: Option.some(message) }),
  },
  view: (html, { failure }) => {
    const input = html.input
      .class("input")
      .attrs({ placeholder: PLACEHOLDER, "aria-label": LABEL })
      .value(urlOf(html.reads.draft, html.props.packageId))
      .on("input", ({ value }) => LinkMessage.UpdatedUrl({ url: value }));
    const submit = Button(html, {
      element: html.button.class("button", "button-default").children(SUBMIT),
      props: { type: "submit", disabled: html.isRunning(LinkBooth) },
    });
    const failed = pipe(
      failure,
      Option.map((message) => html.p.class("failure").children(message)),
      Option.toArray,
    );
    return html.form
      .class("stack-2")
      .on("submit", LinkMessage.SubmittedUrl())
      .children(html.div.class("row").children(input, submit), failed);
  },
});

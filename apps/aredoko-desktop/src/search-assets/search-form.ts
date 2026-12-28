import { Button } from "@r_masseater/dorvelin";
import { Schema, String as Str } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Search, X } from "lucide";

import { Finding, FindingMessage } from "#/asset/index.ts";
import { Icon } from "#/ui/index.ts";

/** @hime5 aredoko-desktop.search-form.placeholder */
const PLACEHOLDER = "木の床、赤いドラム缶、剣";

/** @hime5 aredoko-desktop.search-form.label */
const LABEL = "検索語";

/** @hime5 aredoko-desktop.search-form.submit */
const SUBMIT = "検索する";

/** @hime5 aredoko-desktop.search-form.clear */
const CLEAR = "検索をやめる";

/** @hime5 aredoko-desktop.search-form.message */
const SearchMessage = UiSchema.TaggedEnum({
  UpdatedDraft: { draft: Schema.String },
  SubmittedSearch: {},
  PressedClear: {},
});

/** @stability experimental */
export const SearchForm = Html.component({
  name: "SearchForm",
  model: Schema.Struct({}),
  message: SearchMessage,
  reads: { finding: Finding },
}).make({
  init: () => ({}),
  update: {
    UpdatedDraft: (step, { draft }) => step.send(Finding, FindingMessage.EditedDraft({ draft })),
    SubmittedSearch: (step) => step.send(Finding, FindingMessage.SubmittedDraft()),
    PressedClear: (step) => step.send(Finding, FindingMessage.ClearedSearch()),
  },
  view: (html) => {
    const { draft, query } = html.reads.finding;
    const clear = html.button
      .class("button", "button-ghost", "button-icon")
      .attrs({ "aria-label": CLEAR, title: CLEAR })
      .children(Icon(html, X));
    const submit = html.button
      .class("button", "button-default")
      .children(Icon(html, Search), SUBMIT);
    return html.form
      .class("search-form")
      .on("submit", SearchMessage.SubmittedSearch())
      .children(
        html.input
          .class("input")
          .attrs({
            type: "text",
            enterkeyhint: "search",
            placeholder: PLACEHOLDER,
            "aria-label": LABEL,
          })
          .value(draft)
          .on("input", ({ value }) => SearchMessage.UpdatedDraft({ draft: value })),
        (Str.isNonEmpty(draft) || Str.isNonEmpty(query)) &&
          Button(html, { element: clear, onPress: SearchMessage.PressedClear() }),
        Button(html, { element: submit, props: { type: "submit" } }),
      );
  },
});

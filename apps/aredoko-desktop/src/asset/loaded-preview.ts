import { Option, Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Html } from "effect/ui/html";
import { ImageOff } from "lucide";

import { Icon, STATELESS, UNCHANGING } from "#/ui/index.ts";

import { LoadPreview } from "./load-preview.ts";

/** @stability experimental */
export const LoadedPreview = Html.component({
  name: "LoadedPreview",
  props: Schema.Struct({ assetId: Schema.Int, alt: Schema.String }),
  ...STATELESS,
  queries: { preview: { query: LoadPreview, args: ({ props }) => ({ assetId: props.assetId }) } },
}).make({
  ...UNCHANGING,
  view: (html) =>
    html.span.class("preview").children(
      html.queries.preview.pipe(
        AsyncResult.value,
        Option.match({
          onNone: () => Icon(html, ImageOff, "icon-preview"),
          onSome: (source) =>
            html.img.class("preview-image").attrs({ src: source, alt: html.props.alt }),
        }),
      ),
    ),
});

import { Array as Arr, Option, Schema, pipe } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Command, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";

import { ListSources } from "#/api/index.ts";
import { unloaded } from "#/ui/index.ts";

import { folderName } from "./known-folders.ts";
import { LoadLibrary } from "./load-library.ts";
import { RemoveSource } from "./remove-source.ts";
import { SourceRow } from "./source-row.ts";

/** @hime5 aredoko-desktop.source-list.message */
const SourcesMessage = UiSchema.TaggedEnum({
  PressedRemove: { id: Schema.Int },
  EndedRemove: {},
});

/** @stability experimental */
export const SourceList = Html.component({
  name: "SourceList",
  model: Schema.Struct({}),
  message: SourcesMessage,
  queries: {
    library: { query: LoadLibrary, args: () => ({}) },
    sources: { query: ListSources, args: () => ({}) },
  },
}).make({
  init: () => ({}),
  update: {
    PressedRemove: (step, { id }) =>
      step.run(
        RemoveSource.make({ id }).pipe(
          Command.match({
            onSuccess: () => SourcesMessage.EndedRemove(),
            onFailure: () => SourcesMessage.EndedRemove(),
          }),
          Command.afterRefetch("Infinity"),
        ),
      ),
    EndedRemove: (step) => step.model,
  },
  view: (html) => {
    const library = AsyncResult.value(html.queries.library);
    return AsyncResult.match(html.queries.sources, {
      ...unloaded(html),
      onSuccess: ({ value }) => {
        const rows = pipe(
          value,
          Arr.map((source) =>
            SourceRow(html, source, {
              named: pipe(
                library,
                Option.flatMap((info) => folderName(info, source.path)),
              ),
              removing: html.isRunning(RemoveSource, { id: source.id }),
              onRemove: SourcesMessage.PressedRemove({ id: source.id }),
            }),
          ),
        );
        return html.ul.class("sources").attr("role", "list").children(rows);
      },
    });
  },
});

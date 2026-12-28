import { Array as Arr, Effect, Option, Schema, pipe } from "effect";
import { Command, Component, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { FolderPlus } from "lucide";

import { ListSources } from "#/api/index.ts";

import { AddButton } from "./add-button.ts";
import { AddFolder } from "./add-folder.ts";
import { addableFolders } from "./known-folders.ts";
import { LoadLibrary } from "./load-library.ts";
import { pickFolder } from "./pickers.ts";

/** @hime5 aredoko-desktop.add-folders.label */
const LABEL = "フォルダを登録";

/** @hime5 aredoko-desktop.add-folders.message */
const AddMessage = UiSchema.TaggedEnum({
  PressedAdd: { path: Schema.String },
  PressedPick: {},
  PickedFolder: { path: Schema.String },
  EndedAdd: {},
});

/** @hime5 aredoko-desktop.add-folders.pick-folder */
const PickFolder = Command.make("PickFolder", {}, () =>
  pickFolder.pipe(
    Effect.map(
      Option.match({
        onNone: () => Component.noop,
        onSome: (path) => AddMessage.PickedFolder({ path }),
      }),
    ),
  ),
);

const adding = (path: string): Command.Command<typeof AddMessage.Type, AddFolder> =>
  AddFolder.make({ path }).pipe(
    Command.match({
      onSuccess: () => AddMessage.EndedAdd(),
      onFailure: () => AddMessage.EndedAdd(),
    }),
    Command.afterRefetch("Infinity"),
  );

/** @stability experimental */
export const AddFolders = Html.component({
  name: "AddFolders",
  props: Schema.Struct({ stacked: Schema.Boolean }),
  model: Schema.Struct({ picked: Schema.Option(Schema.String) }),
  message: AddMessage,
  queries: {
    library: { query: LoadLibrary, args: () => ({}) },
    sources: { query: ListSources, args: () => ({}) },
  },
}).make({
  init: () => ({ picked: Option.none() }),
  update: {
    PressedAdd: (step, { path }) => step.run(adding(path)),
    PressedPick: (step) => step.run(PickFolder.make()),
    PickedFolder: (step, { path }) => step.evolve({ picked: Option.some(path) }).run(adding(path)),
    EndedAdd: (step) => step.model,
  },
  view: (html, { picked }) => {
    const { stacked } = html.props;
    const known = pipe(
      addableFolders(html.queries.library, html.queries.sources),
      Arr.map(({ path, label, icon }) =>
        AddButton(
          html,
          {
            icon,
            label,
            disabled: html.isRunning(AddFolder, { path }),
            onPress: AddMessage.PressedAdd({ path }),
          },
          stacked,
        ),
      ),
    );
    const addingPicked = Option.exists(picked, (path) => html.isRunning(AddFolder, { path }));
    return html.div.class(stacked && "stack-2", !stacked && "wrap").children(
      known,
      AddButton(
        html,
        {
          icon: FolderPlus,
          label: LABEL,
          disabled: html.isRunning(PickFolder) || addingPicked,
          onPress: AddMessage.PressedPick(),
        },
        stacked,
      ),
    );
  },
});

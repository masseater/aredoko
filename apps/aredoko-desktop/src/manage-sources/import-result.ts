import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import { CircleAlert, CircleCheck } from "lucide";

import { Icon, Notice } from "#/ui/index.ts";

import { LastImportSchema } from "./imports.ts";

/** @hime5 aredoko-desktop.import-result.nothing */
const NOTHING = "取り込めるアセットがありませんでした";

/** @hime5 aredoko-desktop.import-result.none-placed */
const NONE_PLACED = 0;

/** @stability experimental */
export const ImportResult = <Msg>(
  html: Html.H<Msg>,
  last: typeof LastImportSchema.Type,
): View.Input<Msg> =>
  LastImportSchema.match(last, {
    NotYet: () => [],
    Importing: () => [],
    Failed: ({ message }) =>
      Notice(html, { tone: "error", small: true }, Icon(html, CircleAlert), message),
    Placed: ({ packages }) => {
      if (packages === NONE_PLACED) {
        return Notice(html, { small: true }, Icon(html, CircleAlert), NOTHING);
      }
      return Notice(
        html,
        { small: true },
        Icon(html, CircleCheck),
        `${packages.toString()} 個を取り込みました`,
      );
    },
  });

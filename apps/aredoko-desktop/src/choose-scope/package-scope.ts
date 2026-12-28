import { Select } from "@r_masseater/dorvelin";
import { Array as Arr, Option, Schema, pipe } from "effect";
import { AsyncResult } from "effect/reactivity";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { ChevronDown, Package } from "lucide";

import { ListPackages } from "#/api/index.ts";
import { Finding, FindingMessage } from "#/asset/index.ts";
import { Icon } from "#/ui/index.ts";

import { idOf, scopesOf, valueOf } from "./scopes.ts";

/** @hime5 aredoko-desktop.package-scope.label */
const LABEL = "パッケージ";

/** @hime5 aredoko-desktop.package-scope.message */
const ScopeMessage = UiSchema.TaggedEnum({
  RequestedOpen: { open: Schema.Boolean },
  PickedScope: { packageId: Schema.Option(Schema.Int) },
});

/** @stability experimental */
export const PackageScope = Html.component({
  name: "PackageScope",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ScopeMessage,
  reads: { finding: Finding },
  queries: { packages: { query: ListPackages, args: () => ({}) } },
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpen: (step, { open }) => step.evolve({ open }),
    PickedScope: (step, { packageId }) =>
      step.send(Finding, FindingMessage.PickedPackage({ packageId })),
  },
  view: (html, { open }) => {
    const packages = AsyncResult.getOrElse(html.queries.packages, () => []);
    const scopes = scopesOf(packages);
    return Select(html, {
      props: {
        open,
        value: valueOf(html.reads.finding.packageId),
        items: pipe(
          scopes,
          Arr.map(({ value, label }) => ({ value, label })),
        ),
        sideOffset: 4,
        align: "start",
        alignItemWithTrigger: false,
      },
      onEmit: {
        RequestedOpen: () => ScopeMessage.RequestedOpen({ open: true }),
        RequestedClose: () => ScopeMessage.RequestedOpen({ open: false }),
        Picked: ({ value }) => ScopeMessage.PickedScope({ packageId: idOf(value) }),
        Settled: () => Option.getOrUndefined(Option.none()),
      },
      view: (select) => {
        const trigger = select
          .trigger(html.button.class("scope-trigger").attr("aria-label", LABEL))
          .children(
            Icon(html, Package),
            select.value(html.span.class("scope-value")),
            Icon(html, ChevronDown, "faded"),
          );
        const options = pipe(
          scopes,
          Arr.map(({ value, label, count }) =>
            select
              .item({ element: html.div.class("scope-item"), value })
              .key(value)
              .children(
                select.itemText(html.div).children(label),
                html.span.class("quiet").children(count),
              ),
          ),
        );
        const popup = select
          .popup(html.div.class("scope-popup"))
          .children(select.list(html.div.class("scope-list")).children(options));
        return html.div
          .class("scope")
          .children(trigger, select.positioner(html.div.class("scope-positioner")).children(popup));
      },
    });
  },
});

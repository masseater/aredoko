import { describe, expect, it } from "@effect/vitest";
import { mockIPC, mockWindows } from "@tauri-apps/api/mocks";
import { AredokoClient, aredokoRpcs, requestFailed } from "aredoko-protocol";
import type {
  packageSchema,
  searchResultSchema,
  sourceSchema,
  statusSchema,
} from "aredoko-protocol";
import { Array as Arr, Effect, Layer, Option, Record as Rec, pipe } from "effect";
import type { Scope } from "effect";
import { RpcTest } from "effect/rpc";
import { BrowserHost } from "effect/ui/html";
import { page, userEvent } from "vite-plus/test/browser";
import type { Locator } from "vite-plus/test/browser";

import { App } from "./shell/index.ts";

import styles from "#/styles.css?inline";

type Asset = ReturnType<typeof searchResultSchema>["Type"];
type Package = ReturnType<typeof packageSchema>["Type"];
type Source = ReturnType<typeof sourceSchema>["Type"];
type Status = ReturnType<typeof statusSchema>["Type"];

/** @hime5 aredoko-desktop.aredoko-test.nothing */
const NOTHING = Option.getOrNull(Option.none());

/** @hime5 aredoko-desktop.aredoko-test.furniture */
const FURNITURE: Package = {
  id: 1,
  kind: "files",
  path: String.raw`C:\assets\furniture`,
  name: "木の家具",
  assets: 3,
  summary: { counts: [], shaders: [], avatars: [], colors: [] },
  booth: NOTHING,
};

const assetOf = (
  asset: Readonly<Pick<Asset, "assetId" | "kind" | "pathname" | "score">>,
): Asset => ({
  ...asset,
  guid: `guid-${asset.assetId.toString()}`,
  packageId: FURNITURE.id,
  packageName: FURNITURE.name,
  packageKind: FURNITURE.kind,
  hasPreview: false,
  analyzing: false,
  file: `${FURNITURE.path}\\${asset.pathname}`,
});

/** @hime5 aredoko-desktop.aredoko-test.assets */
const ASSETS: readonly Asset[] = [
  assetOf({ assetId: 1, kind: "model", pathname: "chair.fbx", score: 0.9 }),
  assetOf({ assetId: 2, kind: "model", pathname: "table.fbx", score: 0.6 }),
  assetOf({ assetId: 3, kind: "texture", pathname: "grain.png", score: 0.1 }),
];

/** @hime5 aredoko-desktop.aredoko-test.downloads */
const DOWNLOADS: Source = { id: 1, path: String.raw`D:\downloads`, kind: "folder", packages: 4 };

/** @hime5 aredoko-desktop.aredoko-test.item-url */
const ITEM_URL = "https://booth.pm/ja/items/5";

const isKept = (kinds: readonly Asset["kind"][], asset: Asset): boolean =>
  Arr.isReadonlyArrayEmpty(kinds) || Arr.contains(kinds, asset.kind);

/** @hime5 aredoko-desktop.aredoko-test.world */
type World = Readonly<{
  packages: readonly Package[];
  sources: readonly Source[];
  imported: Option.Option<number>;
  reachable: boolean;
}>;

/** @hime5 aredoko-desktop.aredoko-test.usual */
const USUAL: World = {
  packages: [FURNITURE],
  sources: [DOWNLOADS],
  imported: Option.none(),
  reachable: true,
};

/** @hime5 aredoko-desktop.aredoko-test.found */
const FOUND: Readonly<Record<string, readonly Asset[]>> = {
  椅子: pipe(
    ASSETS,
    Arr.filter(({ kind }) => kind === "model"),
  ),
};

type Refusal = ReturnType<typeof requestFailed>;

const refused = (): Refusal => requestFailed("Failed", "用意していません");

const ignored = (): Effect.Effect<void> => Effect.void;

/** @hime5 aredoko-desktop.aredoko-test.unused */
const UNUSED = {
  AddSource: refused,
  GetPackage: refused,
  GetPreview: refused,
  Extract: refused,
  ReadModel: refused,
  ReadModelPart: refused,
  Reindex: ignored,
  PutProjectAssets: ignored,
  PutRender: ignored,
  FailRender: ignored,
  PutAssetStore: ignored,
};

const statusOf = ({ reachable, packages }: World): Effect.Effect<Status, Effect.Error<Refusal>> => {
  if (!reachable) {
    return requestFailed("Failed", "止まっています");
  }
  return Effect.succeed({
    version: "1.2.3",
    device: "cpu",
    indexing: false,
    current: NOTHING,
    analyzingAssetIds: [],
    packages: packages.length,
    step: { done: 0, total: 0 },
    images: { done: 0, total: 0 },
  });
};

const serverOf = (world: World): Layer.Layer<AredokoClient> => {
  const kept = { packages: world.packages, sources: world.sources };
  const handlers = aredokoRpcs().toLayer({
    ...UNUSED,
    ListRenderJobs: () => Effect.succeed({ jobs: [] }),
    GetStatus: () => statusOf(world),
    GetLibrary: () =>
      Effect.succeed({ path: String.raw`C:\library`, assetStore: NOTHING, blm: NOTHING }),
    ListPackages: () => Effect.sync(() => ({ packages: kept.packages })),
    ListSources: () => Effect.sync(() => ({ sources: kept.sources })),
    RemoveSource: ({ id }) =>
      Effect.sync(() => {
        kept.sources = pipe(
          kept.sources,
          Arr.filter((source) => source.id !== id),
        );
      }),
    ImportFiles: () =>
      Option.match(world.imported, {
        onNone: () => requestFailed("Failed", "ファイルが壊れています"),
        onSome: (packages) => Effect.succeed({ packages }),
      }),
    ListAssets: ({ kinds }) => {
      const assets = pipe(
        ASSETS,
        Arr.filter((asset) => isKept(kinds, asset)),
      );
      return Effect.succeed({ assets, total: assets.length });
    },
    Search: ({ query }) => Effect.succeed({ results: FOUND[query] ?? [] }),
    LinkBooth: ({ url }) => {
      if (url !== ITEM_URL) {
        return requestFailed("Invalid", "商品ページの URL ではありません");
      }
      return Effect.sync(() => {
        const booth = { id: 5, url, name: "木の椅子", shop: "木工所", price: "¥ 1,200", tags: [] };
        const linked = { ...FURNITURE, booth };
        kept.packages = [linked];
        return linked;
      });
    },
  });
  return aredokoRpcs().pipe(
    RpcTest.makeClient,
    Layer.effect(AredokoClient),
    Layer.provide(handlers),
  );
};

/** @hime5 aredoko-desktop.aredoko-test.desktop */
interface Desktop {
  autostart: boolean;
  opened: readonly unknown[];
}

const fakeDesktop = (): Desktop => {
  const desktop: Desktop = { autostart: false, opened: [] };
  const handlers: Readonly<Record<string, (payload: unknown) => unknown>> = {
    "plugin:autostart|is_enabled": () => desktop.autostart,
    "plugin:autostart|enable": () => {
      desktop.autostart = true;
      return NOTHING;
    },
    "plugin:dialog|open": () => [String.raw`C:\dl\a.zip`],
    "plugin:opener|open_path": (payload) => {
      desktop.opened = Arr.append(desktop.opened, payload);
      return NOTHING;
    },
  };
  mockWindows("main");
  mockIPC(
    (command, payload) =>
      pipe(
        Rec.get(handlers, command),
        Option.match({
          onNone: () => {
            throw new Error(`unexpected command ${command}`);
          },
          onSome: (handler) => handler(payload),
        }),
      ),
    { shouldMockEvents: true },
  );
  return desktop;
};

/** @hime5 aredoko-desktop.aredoko-test.attached */
type Attached = Readonly<{ style: HTMLStyleElement; container: HTMLDivElement }>;

const attach: Effect.Effect<Attached> = Effect.sync(() => {
  const style = document.createElement("style");
  style.textContent = styles;
  document.head.append(style);
  const container = document.createElement("div");
  document.body.append(container);
  return { style, container };
});

const mount = (world: World): Effect.Effect<void, never, Scope.Scope> =>
  Effect.acquireRelease(attach, ({ style, container }) =>
    Effect.sync(() => {
      container.remove();
      style.remove();
    }),
  ).pipe(
    Effect.flatMap(({ container }) =>
      BrowserHost.mount(App, {}, container).pipe(Layer.provide(serverOf(world)), Layer.build),
    ),
    Effect.asVoid,
  );

const act = (step: () => Promise<unknown>): Effect.Effect<unknown> => Effect.promise(step);

const visible = (locator: Readonly<Locator>): Effect.Effect<unknown> =>
  act(() => expect.element(locator).toBeVisible());

const missing = (locator: Readonly<Locator>): Effect.Effect<unknown> =>
  act(() => expect.element(locator).not.toBeInTheDocument());

const button = (name: string): Locator => page.getByRole("button", { name });

const press = (name: string): Effect.Effect<unknown> => act(() => userEvent.click(button(name)));

const tile = (file: string): Locator => page.getByRole("button", { name: file, exact: false });

const select = (file: string): Effect.Effect<unknown> => act(() => userEvent.click(tile(file)));

const searchFor = (words: string): Effect.Effect<unknown> =>
  act(() => userEvent.fill(page.getByRole("textbox", { name: "検索語" }), words)).pipe(
    Effect.andThen(press("検索する")),
  );

const linkTo = (url: string): Effect.Effect<unknown> =>
  act(() =>
    userEvent.fill(page.getByRole("textbox", { name: "BOOTH の商品ページの URL" }), url),
  ).pipe(Effect.andThen(press("紐づける")));

describe("finding assets", () => {
  it.live("narrows the library to a kind", () =>
    Effect.gen(function* test() {
      fakeDesktop();
      yield* mount(USUAL);
      yield* visible(tile("grain.png"));
      yield* press("3D モデル");
      yield* missing(tile("grain.png"));
      yield* visible(tile("chair.fbx"));
    }),
  );

  it.live("searches by words and keeps weaker candidates until asked", () =>
    Effect.gen(function* test() {
      fakeDesktop();
      yield* mount(USUAL);
      yield* searchFor("椅子");
      yield* missing(tile("table.fbx"));
      yield* visible(tile("chair.fbx"));
      yield* press("ほかの候補を見る");
      yield* visible(tile("table.fbx"));
      yield* press("検索をやめる");
      yield* visible(tile("grain.png"));
    }),
  );

  it.live("says that nothing was found", () =>
    Effect.gen(function* test() {
      fakeDesktop();
      yield* mount(USUAL);
      yield* searchFor("ドラム缶");
      yield* visible(page.getByText("見つかりませんでした"));
    }),
  );

  it.live("opens the file of the selected asset", () =>
    Effect.gen(function* test() {
      const desktop = fakeDesktop();
      yield* mount(USUAL);
      yield* select("chair.fbx");
      yield* press("ファイルを開く");
      yield* act(() =>
        expect
          .poll(() => desktop.opened)
          .toMatchObject([{ path: String.raw`C:\assets\furniture\chair.fbx` }]),
      );
    }),
  );
});

describe("linking a package to BOOTH", () => {
  it.live("shows why a link was refused and then the linked item", () =>
    Effect.gen(function* test() {
      fakeDesktop();
      yield* mount(USUAL);
      yield* select("chair.fbx");
      yield* press("パッケージを表示");
      yield* linkTo("https://example.com");
      yield* visible(page.getByText("商品ページの URL ではありません"));
      yield* linkTo(ITEM_URL);
      yield* visible(page.getByText("木工所・¥ 1,200"));
    }),
  );
});

/** @hime5 aredoko-desktop.aredoko-test.imports */
const IMPORTS = pipe(
  [
    { packages: 2, said: "2 個を取り込みました" },
    { packages: 0, said: "取り込めるアセットがありませんでした" },
  ],
  Arr.map(({ packages, said }) => ({ imported: Option.some(packages), said })),
  Arr.append({ imported: Option.none<number>(), said: "ファイルが壊れています" }),
);

describe("importing files", () => {
  it.live.each(IMPORTS)("says $said", ({ imported, said }) =>
    Effect.gen(function* test() {
      fakeDesktop();
      yield* mount({ ...USUAL, packages: [], imported });
      yield* press("ファイルを取り込む");
      yield* visible(page.getByText(said));
    }),
  );
});

describe("settings", () => {
  it.live("turns on starting at sign-in", () =>
    Effect.gen(function* test() {
      const desktop = fakeDesktop();
      yield* mount(USUAL);
      yield* press("設定");
      const autostart = page.getByRole("switch", { name: "Windows へのサインイン時に起動する" });
      yield* act(() => userEvent.click(autostart));
      yield* act(() => expect.element(autostart).toBeChecked());

      expect(desktop.autostart).toBe(true);
    }),
  );

  it.live("removes a folder", () =>
    Effect.gen(function* test() {
      fakeDesktop();
      yield* mount(USUAL);
      yield* press("設定");
      yield* visible(page.getByText(DOWNLOADS.path));
      yield* press("登録を外す");
      yield* missing(page.getByText(DOWNLOADS.path));
    }),
  );
});

describe("the server's state", () => {
  it.live("says that the server cannot be reached", () =>
    Effect.gen(function* test() {
      fakeDesktop();
      yield* mount({ ...USUAL, reachable: false });
      yield* visible(page.getByText("接続できません"));
    }),
  );
});

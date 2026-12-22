import { layerGlobal } from "@effect/opentelemetry/OtelTracer";
import { convertFileSrc } from "@tauri-apps/api/core";
import { appLocalDataDir, join } from "@tauri-apps/api/path";
import { AredokoClient, aredokoClientLayer } from "aredoko-protocol";
import type {
  assetKindSchema,
  packageSchema,
  searchResultSchema,
  sourceSchema,
  sourceKindSchema,
  statusSchema,
} from "aredoko-protocol";
import { Array, Duration, Effect, Layer, ManagedRuntime, Option, Schema, pipe } from "effect";
import { FetchHttpClient, HttpClient } from "effect/http";

import { ServerError } from "./server-error.ts";

/** @hime5 aredoko-desktop.aredoko.status-timeout */
const STATUS_TIMEOUT = Duration.fromInputUnsafe("3 seconds");

/** @hime5 aredoko-desktop.aredoko.request-timeout */
const REQUEST_TIMEOUT = Duration.fromInputUnsafe("15 seconds");

/** @hime5 aredoko-desktop.aredoko.long-request-timeout */
const LONG_REQUEST_TIMEOUT = Duration.fromInputUnsafe("10 minutes");

/** @hime5 aredoko-desktop.aredoko.unreachable */
const UNREACHABLE = "接続できません";

const unreachable = (): ServerError => ServerError.make({ message: UNREACHABLE });

const readEndpoint = Effect.fn(
  function* readEndpoint(name: string) {
    const httpClient = yield* HttpClient.HttpClient;
    const directory = yield* Effect.tryPromise({ try: appLocalDataDir, catch: unreachable });
    const file = yield* Effect.tryPromise({
      try: () => join(directory, name),
      catch: unreachable,
    });
    const response = yield* HttpClient.filterStatusOk(httpClient).get(convertFileSrc(file));
    return yield* response.text;
  },
  Effect.provideService(FetchHttpClient.RequestInit, { cache: "no-store" }),
  Effect.provideService(HttpClient.TracerPropagationEnabled, false),
);

/** @hime5 aredoko-desktop.aredoko.runtime */
const runtime = ManagedRuntime.make(
  Layer.mergeAll(aredokoClientLayer(readEndpoint), layerGlobal).pipe(
    Layer.provide(FetchHttpClient.layer),
  ),
);

const run = <Value>(
  duration: Duration.Duration,
  request: Effect.Effect<Value, { readonly message: string }, AredokoClient>,
): Promise<Value> =>
  runtime.runPromise(
    request.pipe(
      Effect.timeoutOrElse({
        duration,
        orElse: () => Effect.fail({ message: UNREACHABLE }),
      }),
      Effect.mapError(({ message }) => ServerError.make({ message })),
    ),
  );

const callWithin =
  (duration: Duration.Duration) =>
  <Value>(
    request: (
      client: typeof AredokoClient.Service,
    ) => Effect.Effect<Value, { readonly message: string }>,
  ): Promise<Value> =>
    run(duration, AredokoClient.pipe(Effect.flatMap(request)));

const call = callWithin(REQUEST_TIMEOUT);
const callLong = callWithin(LONG_REQUEST_TIMEOUT);

export const getStatus = (): Promise<ReturnType<typeof statusSchema>["Type"]> =>
  call(({ GetStatus: getStatusRpc }) =>
    getStatusRpc().pipe(
      Effect.timeoutOrElse({
        duration: STATUS_TIMEOUT,
        orElse: () => Effect.fail({ message: UNREACHABLE }),
      }),
    ),
  );

export const listSources = (): Promise<readonly ReturnType<typeof sourceSchema>["Type"][]> =>
  call(({ ListSources: listSourcesRpc }) => Effect.map(listSourcesRpc(), ({ sources }) => sources));

export const addSource = (source: {
  readonly path: string;
  readonly kind: ReturnType<typeof sourceKindSchema>["Type"];
}): Promise<ReturnType<typeof sourceSchema>["Type"]> =>
  call(({ AddSource: addSourceRpc }) => addSourceRpc(source));

export const removeSource = (id: number): Promise<void> =>
  call(({ RemoveSource: removeSourceRpc }) => removeSourceRpc({ id }));

/** @hime5 aredoko-desktop.aredoko.library-info */
export interface LibraryInfo {
  readonly path: string;
  readonly assetStore: Option.Option<string>;
  readonly blm: Option.Option<string>;
}

export const getLibrary = (): Promise<LibraryInfo> =>
  call(({ GetLibrary: getLibraryRpc }) =>
    Effect.map(getLibraryRpc(), ({ path, assetStore, blm }) => ({
      path,
      assetStore: Option.fromNullOr(assetStore),
      blm: Option.fromNullOr(blm),
    })),
  );

export const importFiles = (paths: readonly string[]): Promise<number> =>
  callLong(({ ImportFiles: importFilesRpc }) =>
    Effect.map(importFilesRpc({ paths }), ({ packages }) => packages),
  );

export const listPackages = (): Promise<readonly ReturnType<typeof packageSchema>["Type"][]> =>
  call(({ ListPackages: listPackagesRpc }) =>
    Effect.map(listPackagesRpc(), ({ packages }) => packages),
  );

export const linkBooth = (link: {
  readonly packageId: number;
  readonly url: string;
}): Promise<ReturnType<typeof packageSchema>["Type"]> =>
  call(({ LinkBooth: linkBoothRpc }) => linkBoothRpc(link));

export const search = (query: {
  readonly query: string;
  readonly kinds: readonly ReturnType<typeof assetKindSchema>["Type"][];
  readonly limit: number;
  readonly packageId: number | null;
}): Promise<readonly ReturnType<typeof searchResultSchema>["Type"][]> =>
  call(({ Search: searchRpc }) => Effect.map(searchRpc(query), ({ results }) => results));

export const listAssets = (query: {
  readonly packageId: number | null;
  readonly kinds: readonly ReturnType<typeof assetKindSchema>["Type"][];
  readonly offset: number;
  readonly limit: number;
}): Promise<
  Readonly<{ assets: readonly ReturnType<typeof searchResultSchema>["Type"][]; total: number }>
> => call(({ ListAssets: listAssetsRpc }) => listAssetsRpc(query));

export const extract = (
  assetIds: readonly number[],
): Promise<Readonly<{ path: string; assets: number }>> =>
  callLong(({ Extract: extractRpc }) => extractRpc({ assetIds }));

export const listRenderJobs = (): Promise<
  readonly Readonly<{ assetId: number; pathname: string }>[]
> =>
  call(({ ListRenderJobs: listRenderJobsRpc }) =>
    Effect.map(listRenderJobsRpc(), ({ jobs }) => jobs),
  );

type ReadPart<Failure> = (query: {
  readonly assetId: number;
  readonly file: string | null;
  readonly offset: number;
}) => Effect.Effect<Readonly<{ data: Uint8Array }>, Failure>;

/** @hime5 aredoko-desktop.aredoko.start */
const START = 0;

/** @hime5 aredoko-desktop.aredoko.whole-model */
const WHOLE_MODEL = Option.getOrNull(Option.none<string>());

const partsFrom = <Failure>(
  readPart: ReadPart<Failure>,
  query: Readonly<{ assetId: number; file: string | null; size: number; offset: number }>,
): Effect.Effect<readonly Uint8Array[], Failure> => {
  if (query.offset >= query.size) {
    return Effect.succeed([]);
  }
  return readPart(query).pipe(
    Effect.flatMap(({ data }) =>
      partsFrom(readPart, { ...query, offset: query.offset + data.length }).pipe(
        Effect.map(Array.prepend(data)),
      ),
    ),
  );
};

/** @hime5 aredoko-desktop.aredoko.whole-file */
interface WholeFile {
  readonly assetId: number;
  readonly file: string | null;
  readonly size: number;
}

const joined = (parts: readonly Uint8Array[]): Effect.Effect<Uint8Array> =>
  Effect.promise(() =>
    new Blob(
      pipe(
        parts,
        Array.map((part) => Uint8Array.from(part)),
      ),
    ).arrayBuffer(),
  ).pipe(Effect.map((buffer) => new Uint8Array(buffer)));

const readWhole = <Failure>(
  readPart: ReadPart<Failure>,
  whole: WholeFile,
): Effect.Effect<Uint8Array, Failure> =>
  partsFrom(readPart, { ...whole, offset: START }).pipe(Effect.flatMap(joined));

export const readModel = (
  assetId: number,
): Promise<
  Readonly<{
    name: string;
    model: Uint8Array;
    files: readonly Readonly<{ name: string; data: Uint8Array }>[];
  }>
> =>
  callLong(({ ReadModel: readModelRpc, ReadModelPart: readPart }) =>
    Effect.gen(function* readModelInParts() {
      const { name: modelName, size, files } = yield* readModelRpc({ assetId });
      const model = yield* readWhole(readPart, { assetId, file: WHOLE_MODEL, size });
      const companions = yield* Effect.forEach(
        files,
        ({ name, size: fileSize }) =>
          readWhole(readPart, { assetId, file: name, size: fileSize }).pipe(
            Effect.map((data) => ({ name, data })),
          ),
        { concurrency: 1 },
      );
      return { name: modelName, model, files: companions };
    }),
  );

export const putRender = (rendered: {
  readonly assetId: number;
  readonly pngs: readonly Uint8Array[];
}): Promise<void> => call(({ PutRender: putRenderRpc }) => putRenderRpc(rendered));

export const failRender = (failure: {
  readonly assetId: number;
  readonly reason: string;
}): Promise<void> => call(({ FailRender: failRenderRpc }) => failRenderRpc(failure));

const encodeBase64 = Schema.encodeEffect(Schema.Uint8ArrayFromBase64);

export const getPreview = (assetId: number): Promise<string> =>
  call(({ GetPreview: getPreviewRpc }) =>
    getPreviewRpc({ assetId }).pipe(
      Effect.flatMap(({ png }) => encodeBase64(png)),
      Effect.map((base64) => `data:image/png;base64,${base64}`),
    ),
  );

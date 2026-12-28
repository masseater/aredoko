import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, layer } from "@effect/vitest";
import { endpointContract } from "@r_masseater/local-rpc-server/client";
import { AredokoClient, aredokoClientLayer } from "aredoko-protocol";
import { Effect, FileSystem, Layer, Option, Path, Schema, String, pipe } from "effect";

import { Settings } from "#/settings/index.ts";

import { VERSION } from "./handlers.ts";
import { serve } from "./serve.ts";

/** @hime5 aredoko-server.serve-test.embedder-worker */
const EMBEDDER_WORKER = new URL("./embedder-worker.test.worklet.ts", import.meta.url);

/** @hime5 aredoko-server.serve-test.wrong-token */
const WRONG_TOKEN = "wrong";

/** @hime5 aredoko-server.serve-test.filler */
const FILLER = "0";

/** @hime5 aredoko-server.serve-test.token-length */
const TOKEN_LENGTH = 64;

/** @hime5 aredoko-server.serve-test.stale-endpoint */
const STALE_ENDPOINT = "{}";

/** @hime5 aredoko-server.serve-test.world-readable */
const WORLD_READABLE = 0o644;

/** @hime5 aredoko-server.serve-test.owner-only */
const OWNER_ONLY = 0o600;

/** @hime5 aredoko-server.serve-test.permission-range */
const PERMISSION_RANGE = 0o1000;

/** @hime5 aredoko-server.serve-test.contract */
const CONTRACT = endpointContract();

const decodeEndpoint = Schema.decodeUnknownEffect(Schema.fromJsonString(CONTRACT.schema));

const readEndpoint = Effect.fn(function* readEndpoint(name: string) {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const { dataDirectory } = yield* Settings;
  return yield* fileSystem.readFileString(path.join(dataDirectory, name));
});

/** @hime5 aredoko-server.serve-test.endpoint */
const endpoint = Effect.gen(function* endpoint() {
  const { GetStatus: getStatus } = yield* AredokoClient;
  yield* getStatus();
  const text = yield* readEndpoint(CONTRACT.file);
  return yield* decodeEndpoint(text);
});

/** @hime5 aredoko-server.serve-test.endpoint-permissions */
const endpointPermissions = Effect.gen(function* endpointPermissions() {
  const fileSystem = yield* FileSystem.FileSystem;
  const path = yield* Path.Path;
  const { dataDirectory } = yield* Settings;
  const { mode } = yield* fileSystem.stat(path.join(dataDirectory, CONTRACT.file));
  return mode % PERMISSION_RANGE;
});

/** @hime5 aredoko-server.serve-test.server-in-temporary-folder */
const serverInTemporaryFolder = Layer.unwrap(
  Effect.gen(function* serverInTemporaryFolder() {
    const fileSystem = yield* FileSystem.FileSystem;
    const path = yield* Path.Path;
    const dataDirectory = yield* fileSystem.makeTempDirectoryScoped();
    yield* fileSystem.writeFileString(path.join(dataDirectory, CONTRACT.file), STALE_ENDPOINT, {
      mode: WORLD_READABLE,
    });
    const settings = Layer.succeed(Settings, {
      dataDirectory,
      modelDirectory: Option.none<string>(),
      embedderWorker: EMBEDDER_WORKER,
    });
    return Layer.effectDiscard(Option.none().pipe(serve, Effect.forkScoped)).pipe(
      Layer.provideMerge(settings),
    );
  }),
).pipe(Layer.provideMerge(nodeServices));

/** @hime5 aredoko-server.serve-test.client-and-server */
const clientAndServer = aredokoClientLayer(readEndpoint).pipe(
  Layer.provideMerge(serverInTemporaryFolder),
);

const opens = (url: string): Effect.Effect<boolean> =>
  Effect.callback((resume) => {
    const socket = new WebSocket(url);
    socket.addEventListener("open", () => {
      socket.close();
      resume(Effect.succeed(true));
    });
    socket.addEventListener("error", () => {
      resume(Effect.succeed(false));
    });
    return Effect.sync(() => {
      socket.close();
    });
  });

const opensWith = Effect.fn(function* opensWith(query: string) {
  const { port } = yield* endpoint;
  return yield* opens(`ws://${CONTRACT.host}:${port.toString()}/${query}`);
});

layer(clientAndServer, { excludeTestServices: true })("serve", (it) => {
  it.effect("トークンを付けない接続を断る", () =>
    Effect.gen(function* refusesWithoutToken() {
      const opened = yield* opensWith("");

      expect(opened).toBe(false);
    }),
  );

  it.effect("違うトークンを付けた接続を断る", () =>
    Effect.gen(function* refusesWrongToken() {
      const opened = yield* opensWith(`?${CONTRACT.tokenParameter}=${WRONG_TOKEN}`);

      expect(opened).toBe(false);
    }),
  );

  it.effect("長さが同じで中身の違うトークンを付けた接続を断る", () =>
    Effect.gen(function* refusesSameLengthToken() {
      const { token } = yield* endpoint;
      const forged = pipe(FILLER, String.repeat(token.length));

      expect(token).toHaveLength(TOKEN_LENGTH);
      expect(forged).not.toBe(token);

      const opened = yield* opensWith(`?${CONTRACT.tokenParameter}=${forged}`);

      expect(opened).toBe(false);
    }),
  );
});

layer(clientAndServer, { excludeTestServices: true })("serve with the token", (it) => {
  it.effect("エンドポイントファイルのトークンを付けた接続を受け付ける", () =>
    Effect.gen(function* acceptsToken() {
      const { token } = yield* endpoint;
      const opened = yield* opensWith(`?${CONTRACT.tokenParameter}=${token}`);

      expect(opened).toBe(true);
    }),
  );

  it.effect("エンドポイントファイルから作った URL でつないだクライアントの RPC が往復する", () =>
    Effect.gen(function* roundTrips() {
      const { GetStatus: getStatus } = yield* AredokoClient;
      const { version } = yield* getStatus();

      expect(version).toBe(VERSION);
    }),
  );

  it.effect("前回の起動で残ったエンドポイントファイルを持ち主だけが読めるものに置き換える", () =>
    Effect.gen(function* ownerOnly() {
      const permissions = yield* endpointPermissions;

      expect(permissions).toBe(OWNER_ONLY);
    }),
  );
});

import { Array, Effect, Number, Option, pipe } from "effect";
import {
  Box3,
  Color,
  DirectionalLight,
  HemisphereLight,
  MathUtils,
  PMREMGenerator,
  PerspectiveCamera,
  Scene,
  Sphere,
  Vector3,
  WebGLRenderer,
} from "three";
import type { Object3D } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

import { ModelUnreadable } from "./model-unreadable.ts";

/** @hime5 aredoko-desktop.render-views.size */
const SIZE = 512;

/** @hime5 aredoko-desktop.render-views.field-of-view */
const FIELD_OF_VIEW = 30;

/** @hime5 aredoko-desktop.render-views.pitch */
const PITCH = 15;

/** @hime5 aredoko-desktop.render-views.front */
const FRONT = 0;

/** @hime5 aredoko-desktop.render-views.front-side */
const FRONT_SIDE = 45;

/** @hime5 aredoko-desktop.render-views.side */
const SIDE = 90;

/** @hime5 aredoko-desktop.render-views.back */
const BACK = 180;

/** @hime5 aredoko-desktop.render-views.yaws */
const YAWS = [FRONT, FRONT_SIDE, SIDE, BACK] as const;

/** @hime5 aredoko-desktop.render-views.horizon */
const HORIZON = 90;

/** @hime5 aredoko-desktop.render-views.square */
const SQUARE = 1;

/** @hime5 aredoko-desktop.render-views.near-ratio */
const NEAR_RATIO = 0.01;

/** @hime5 aredoko-desktop.render-views.far-ratio */
const FAR_RATIO = 10;

/** @hime5 aredoko-desktop.render-views.half */
const HALF = 0.5;

/** @hime5 aredoko-desktop.render-views.background */
const BACKGROUND = new Color("#525252");

/** @hime5 aredoko-desktop.render-views.sky */
const SKY = new Color("#ffffff");

/** @hime5 aredoko-desktop.render-views.ground */
const GROUND = new Color("#444444");

/** @hime5 aredoko-desktop.render-views.ambient */
const AMBIENT = 0.6;

/** @hime5 aredoko-desktop.render-views.key */
const KEY = 1.5;

/** @hime5 aredoko-desktop.render-views.key-x */
const KEY_X = -1;

/** @hime5 aredoko-desktop.render-views.key-y */
const KEY_Y = 2;

/** @hime5 aredoko-desktop.render-views.key-z */
const KEY_Z = 1.5;

/** @hime5 aredoko-desktop.render-views.png */
const PNG = "image/png";

/** @hime5 aredoko-desktop.render-views.no-radius */
const NO_RADIUS = 0;

/** @hime5 aredoko-desktop.render-views.environment-blur */
const ENVIRONMENT_BLUR = 0.04;

/** @hime5 aredoko-desktop.render-views.stage */
interface Stage {
  readonly renderer: WebGLRenderer;
  readonly scene: Scene;
  readonly camera: PerspectiveCamera;
}

const sceneOf = (object: Object3D, renderer: WebGLRenderer): Scene => {
  const scene = new Scene();
  scene.background = BACKGROUND;
  scene.environment = new PMREMGenerator(renderer).fromScene(
    new RoomEnvironment(),
    ENVIRONMENT_BLUR,
  ).texture;
  const key = new DirectionalLight(SKY, KEY);
  key.position.set(KEY_X, KEY_Y, KEY_Z);
  scene.add(new HemisphereLight(SKY, GROUND, AMBIENT), key, object);
  return scene;
};

const stageOf = (object: Object3D, sphere: Sphere): Stage => {
  const canvas = document.createElement("canvas");
  const renderer = new WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(SIZE, SIZE, false);
  const scene = sceneOf(object, renderer);
  const camera = new PerspectiveCamera(
    FIELD_OF_VIEW,
    SQUARE,
    sphere.radius * NEAR_RATIO,
    sphere.radius * FAR_RATIO,
  );
  return { renderer, scene, camera };
};

const pngOf = (canvas: HTMLCanvasElement): Effect.Effect<Uint8Array, ModelUnreadable> =>
  Effect.callback<Uint8Array, ModelUnreadable>((resume) => {
    canvas.toBlob((blob) => {
      resume(
        pipe(
          Option.fromNullOr(blob),
          Effect.fromOption,
          Effect.flatMap((png) => Effect.promise(() => png.bytes())),
          Effect.mapError((cause) => ModelUnreadable.make({ pathname: PNG, cause })),
        ),
      );
    }, PNG);
  });

const shoot =
  ({ renderer, scene, camera }: Stage, sphere: Sphere) =>
  (yaw: number): Effect.Effect<Uint8Array, ModelUnreadable> =>
    Effect.suspend(() => {
      const distance = sphere.radius / Math.sin(MathUtils.degToRad(FIELD_OF_VIEW * HALF));
      const direction = new Vector3().setFromSphericalCoords(
        distance,
        MathUtils.degToRad(Number.subtract(HORIZON, PITCH)),
        MathUtils.degToRad(yaw),
      );
      camera.position.copy(sphere.center).add(direction);
      camera.lookAt(sphere.center);
      renderer.render(scene, camera);
      return pngOf(renderer.domElement);
    });

const boundsOf = (object: Object3D): Option.Option<Sphere> => {
  const sphere = new Box3().setFromObject(object).getBoundingSphere(new Sphere());
  return Option.liftPredicate(
    sphere,
    ({ radius }) => globalThis.Number.isFinite(radius) && radius > NO_RADIUS,
  );
};

/** @internal */
export const renderViews = Effect.fn("renderViews")(function* renderViews(object: Object3D) {
  const sphere = boundsOf(object);
  if (Option.isNone(sphere)) {
    return [];
  }
  const stage = yield* Effect.acquireRelease(
    Effect.sync(() => stageOf(object, sphere.value)),
    ({ renderer }) =>
      Effect.sync(() => {
        renderer.dispose();
      }),
  );
  return yield* pipe(YAWS, Array.map(shoot(stage, sphere.value)), Effect.all);
});

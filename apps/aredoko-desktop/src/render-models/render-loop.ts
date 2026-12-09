import { Array, Cause, Duration, Effect, Exit, Fiber } from "effect";

import { failRender, listRenderJobs, putRender, readModel } from "#/api/index.ts";
import { loadModel } from "#/render-models/load-model.ts";
import { renderViews } from "#/render-models/render-views.ts";

/** @hime5 aredoko-desktop.render-loop.busy */
const BUSY = Duration.fromInputUnsafe("1 second");

/** @hime5 aredoko-desktop.render-loop.idle */
const IDLE = Duration.fromInputUnsafe("10 seconds");

/** @hime5 aredoko-desktop.render-loop.job */
interface Job {
  readonly assetId: number;
  readonly pathname: string;
}

const rendered = Effect.fn("rendered")(function* renderJob({ assetId }: Job) {
  const { name, model, files } = yield* Effect.promise(() => readModel(assetId));
  const object = yield* loadModel({ pathname: name, model, files });
  return yield* renderViews(object);
}, Effect.scoped);

const renderOne = Effect.fn("renderOne")(function* renderOne(job: Job) {
  const exit = yield* Effect.exit(rendered(job));
  if (Exit.isSuccess(exit)) {
    const pngs = exit.value;
    return yield* Effect.promise(() => putRender({ assetId: job.assetId, pngs }));
  }
  const reason = Cause.pretty(exit.cause);
  yield* Effect.logWarning("render failed", job.pathname, reason);
  return yield* Effect.promise(() => failRender({ assetId: job.assetId, reason }));
});

/** @hime5 aredoko-desktop.render-loop.render-pending */
const renderPending = Effect.gen(function* renderPending() {
  const jobs = yield* Effect.promise(listRenderJobs);
  yield* Effect.forEach(jobs, renderOne, { concurrency: 1 });
  return Array.match(jobs, { onEmpty: () => IDLE, onNonEmpty: () => BUSY });
}).pipe(Effect.catchCause(() => Effect.succeed(IDLE)));

/** @hime5 aredoko-desktop.render-loop.render-loop */
const renderLoop = renderPending.pipe(Effect.flatMap(Effect.sleep), Effect.forever);

export const startRendering = (): (() => void) => {
  const fiber = Effect.runFork(renderLoop);
  return (): void => {
    fiber.pipe(Fiber.interrupt, Effect.runFork);
  };
};

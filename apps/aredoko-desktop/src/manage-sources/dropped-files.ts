import { getCurrentWebview } from "@tauri-apps/api/webview";
import type { DragDropEvent } from "@tauri-apps/api/webview";
import { Effect, Queue, Stream } from "effect";

/** @hime5 aredoko-desktop.dropped-files.dropped-files */
export const droppedFiles: Stream.Stream<DragDropEvent> = Stream.callback((queue) =>
  Effect.acquireRelease(
    Effect.promise(() =>
      getCurrentWebview().onDragDropEvent(({ payload }) => {
        Queue.offerUnsafe(queue, payload);
      }),
    ),
    (stop) => Effect.sync(stop),
  ),
);

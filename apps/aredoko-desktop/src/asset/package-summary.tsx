import type { summarySchema } from "aredoko-protocol";
import { Array, pipe } from "effect";
import type { ReactNode } from "react";

import { KindCounts } from "./kind-counts.tsx";
import { SummaryField } from "./summary-field.tsx";

const fieldsOf = (
  summary: ReturnType<typeof summarySchema>["Type"],
): readonly Readonly<{ label: string; values: readonly string[] }>[] =>
  pipe(
    [
      { label: "対応アバター", values: summary.avatars },
      { label: "シェーダー", values: summary.shaders },
      { label: "色", values: summary.colors },
    ],
    Array.filter(({ values }) => Array.isReadonlyArrayNonEmpty(values)),
  );

export const PackageSummary = ({
  summary,
}: Readonly<{ summary: ReturnType<typeof summarySchema>["Type"] }>): ReactNode => (
  <div className="flex flex-col gap-4">
    <KindCounts counts={summary.counts} />
    <dl className="flex flex-col gap-3">
      {pipe(
        fieldsOf(summary),
        Array.map(({ label, values }) => (
          <SummaryField key={label} label={label} values={values} />
        )),
      )}
    </dl>
  </div>
);

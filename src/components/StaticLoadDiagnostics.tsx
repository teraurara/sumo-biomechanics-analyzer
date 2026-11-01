import type {
  StaticLoadReport,
} from "../models/staticLoadReport";

interface StaticLoadDiagnosticsProps {
  report:
    StaticLoadReport | null;

  visible: boolean;
}

function forceText(
  value: number,
): string {
  return `${value.toFixed(1)} N`;
}

function percentText(
  value: number,
): string {
  return `${(
    value *
    100
  ).toFixed(1)}%`;
}

export default function StaticLoadDiagnostics({
  report,
  visible,
}: StaticLoadDiagnosticsProps) {
  if (
    !visible ||
    !report
  ) {
    return null;
  }

  const warning =
    !report.valid ||
    report.status ===
      "largeResidual" ||
    report.clamped;

  return (
    <section
      style={{
        position: "fixed",
        right: 16,
        top: 16,
        zIndex: 1001,
        width:
          "min(340px, calc(100vw - 32px))",
        boxSizing: "border-box",
        padding: 14,
        borderRadius: 10,
        background:
          "rgba(18,23,30,0.95)",
        border:
          "1px solid rgba(255,255,255,0.18)",
        boxShadow:
          "0 10px 28px rgba(0,0,0,0.38)",
        color: "#ffffff",
        fontFamily:
          "system-ui, sans-serif",
        fontSize: 13,
      }}
      aria-live="polite"
    >
      <strong
        style={{
          display: "block",
          marginBottom: 10,
        }}
      >
        静的荷重・地面反力
      </strong>

      <div
        style={{
          marginBottom: 8,
          color:
            warning
              ? "#ffd84d"
              : "#70e0a0",
          fontWeight: 700,
        }}
      >
        {
          report.valid
            ? "計算済み"
            : "計算不能"
        }
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "1fr auto auto",
          gap: "5px 10px",
          alignItems: "center",
        }}
      >
        <strong>
          左足
        </strong>

        <span>
          {
            percentText(
              report.left
                .loadRatio,
            )
          }
        </span>

        <span>
          {
            forceText(
              report.left
                .verticalForceN,
            )
          }
        </span>

        <strong>
          右足
        </strong>

        <span>
          {
            percentText(
              report.right
                .loadRatio,
            )
          }
        </span>

        <span>
          {
            forceText(
              report.right
                .verticalForceN,
            )
          }
        </span>
      </div>

      <hr
        style={{
          margin: "10px 0",
          border: 0,
          borderTop:
            "1px solid rgba(255,255,255,0.14)",
        }}
      />

      <div>
        合計反力：
        {
          forceText(
            report
              .totalVerticalForceN,
          )
        }
      </div>

      <div>
        左荷重相当：
        {
          report.left
            .equivalentMassKg
            .toFixed(1)
        }
        kg
      </div>

      <div>
        右荷重相当：
        {
          report.right
            .equivalentMassKg
            .toFixed(1)
        }
        kg
      </div>

      <div
        style={{
          marginTop: 6,
          color:
            report
              .supportLineResidualM >
            0.1
              ? "#ff8a8a"
              : "rgba(255,255,255,0.76)",
        }}
      >
        荷重線残差：
        {
          (
            report
              .supportLineResidualM *
            100
          ).toFixed(1)
        }
        cm
      </div>

      <p
        style={{
          margin:
            "10px 0 0",
          color:
            warning
              ? "#ffd84d"
              : "rgba(255,255,255,0.65)",
          fontSize: 11,
          lineHeight: 1.45,
        }}
      >
        {report.message}
      </p>

      <p
        style={{
          margin:
            "8px 0 0",
          color:
            "rgba(255,255,255,0.55)",
          fontSize: 11,
          lineHeight: 1.45,
        }}
      >
        現在は静止状態かつ鉛直反力のみの近似です。
        水平反力と相手からの外力は含みません。
      </p>
    </section>
  );
}

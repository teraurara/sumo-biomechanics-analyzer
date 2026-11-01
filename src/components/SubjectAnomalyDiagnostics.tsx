import type {
  SubjectAnomalyReport,
} from "../models/subjectAnomalyReport";

interface SubjectAnomalyDiagnosticsProps {
  report:
    SubjectAnomalyReport | null;
}

function severityColor(
  severity:
    "info" |
    "warning" |
    "error",
): string {
  switch (severity) {
    case "error":
      return "#ff7777";

    case "warning":
      return "#ffd84d";

    default:
      return "#70e0a0";
  }
}

function severityLabel(
  severity:
    "info" |
    "warning" |
    "error",
): string {
  switch (severity) {
    case "error":
      return "エラー";

    case "warning":
      return "注意";

    default:
      return "情報";
  }
}

export default function SubjectAnomalyDiagnostics({
  report,
}: SubjectAnomalyDiagnosticsProps) {
  if (!report) {
    return null;
  }

  return (
    <details
      open={
        report.hasBlockingError
      }
      style={{
        position: "fixed",
        right: 16,
        top: 320,
        zIndex: 1002,
        width:
          "min(370px, calc(100vw - 32px))",
        maxHeight:
          "calc(100vh - 340px)",
        overflowY: "auto",
        boxSizing: "border-box",
        padding: 12,
        borderRadius: 10,
        background:
          "rgba(18,23,30,0.96)",
        border:
          report.hasBlockingError
            ? "1px solid rgba(255,80,80,0.65)"
            : "1px solid rgba(255,255,255,0.18)",
        boxShadow:
          "0 10px 28px rgba(0,0,0,0.38)",
        color: "#ffffff",
        fontFamily:
          "system-ui, sans-serif",
        fontSize: 12,
      }}
    >
      <summary
        style={{
          cursor: "pointer",
          fontWeight: 700,
          color:
            report.hasBlockingError
              ? "#ff7777"
              : report.warningCount > 0
                ? "#ffd84d"
                : "#70e0a0",
        }}
      >
        主体力士の異常診断
        {" / "}
        エラー
        {report.errorCount}
        ・注意
        {report.warningCount}
      </summary>

      <div
        style={{
          marginTop: 10,
        }}
      >
        {report.anomalies.map(
          (anomaly) => (
            <article
              key={anomaly.id}
              style={{
                marginBottom: 9,
                padding: 9,
                borderRadius: 7,
                background:
                  "rgba(255,255,255,0.06)",
                borderLeft:
                  `3px solid ${severityColor(
                    anomaly.severity,
                  )}`,
              }}
            >
              <div
                style={{
                  color:
                    severityColor(
                      anomaly.severity,
                    ),
                  fontWeight: 700,
                  marginBottom: 3,
                }}
              >
                {
                  severityLabel(
                    anomaly.severity,
                  )
                }
                ：
                {anomaly.title}
              </div>

              <div
                style={{
                  color:
                    "rgba(255,255,255,0.75)",
                  lineHeight: 1.45,
                }}
              >
                {anomaly.detail}
              </div>
            </article>
          ),
        )}
      </div>

      {report.hasBlockingError && (
        <p
          style={{
            margin:
              "8px 0 0",
            color: "#ff9a9a",
            lineHeight: 1.45,
          }}
        >
          エラーが解消されるまで、
          地面反力ベクトルを非表示にします。
        </p>
      )}
    </details>
  );
}

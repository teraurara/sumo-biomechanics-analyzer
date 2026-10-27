import type {
  BalanceReport,
  FootContactType,
} from "../models/balanceReport";

interface BalanceDiagnosticsProps {
  report: BalanceReport | null;
  visible: boolean;
}


function contactLabel(
  type: FootContactType,
): string {
  switch (type) {
    case "fullSole":
      return "全面接地";

    case "toe":
      return "つま先接地";

    case "heel":
      return "踵接地";

    case "medialEdge":
      return "内側縁接地";

    case "lateralEdge":
      return "外側縁接地";

    case "partialArea":
      return "部分面接地";

    case "point":
      return "点接地";

    default:
      return "非接地";
  }
}

export default function BalanceDiagnostics({
  report,
  visible,
}: BalanceDiagnosticsProps) {
  if (!visible || !report) {
    return null;
  }

  const status =
    !report.supported
      ? "支持基底面外"
      : report.edgeDistance < 0.1
        ? "基底面の縁付近"
        : "支持基底面内";

  const statusColor =
    !report.supported
      ? "#ff7777"
      : report.edgeDistance < 0.1
        ? "#ffd84d"
        : "#70e0a0";

  return (
    <section
      style={{
        position: "fixed",
        right: 16,
        bottom: 16,
        zIndex: 1000,
        width:
          "min(310px, calc(100vw - 32px))",
        padding: 14,
        borderRadius: 10,
        background:
          "rgba(18, 23, 30, 0.94)",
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
        静的安定性
      </strong>

      <div
        style={{
          color: statusColor,
          fontWeight: 700,
          marginBottom: 8,
        }}
      >
        {status}
      </div>

      <div
        style={{
          marginBottom: 8,
          color:
            report.contact.type ===
              "area"
              ? "#70e0a0"
              : report.contact.type ===
                  "none"
                ? "#ff7777"
                : "#ffd84d",
        }}
      >
        接触状態：
        {
          report.contact.type ===
            "area"
            ? "面支持"
            : report.contact.type ===
                "line"
              ? "線支持"
              : report.contact.type ===
                  "point"
                ? "点支持"
                : "非接地"
        }
        {" / "}
        左{
          report.contact
            .leftVertexCount
        }点・右{
          report.contact
            .rightVertexCount
        }点
      </div>

      <div
        style={{
          marginBottom: 4,
        }}
      >
        左足：
        {
          contactLabel(
            report.contact
              .left.type,
          )
        }
        {" / "}
        最短距離
        {
          (
            report.contact
              .left.minimumDistance *
            100
          ).toFixed(1)
        }
        cm
      </div>

      <div
        style={{
          marginBottom: 9,
        }}
      >
        右足：
        {
          contactLabel(
            report.contact
              .right.type,
          )
        }
        {" / "}
        最短距離
        {
          (
            report.contact
              .right.minimumDistance *
            100
          ).toFixed(1)
        }
        cm
      </div>

      <div>
        重心 X：
        {report.centerOfMassWorld[0]
          .toFixed(3)} m
      </div>

      <div>
        重心 Y：
        {report.centerOfMassWorld[1]
          .toFixed(3)} m
      </div>

      <div>
        重心 Z：
        {report.centerOfMassWorld[2]
          .toFixed(3)} m
      </div>

      <div
        style={{
          marginTop: 7,
        }}
      >
        最寄りの支持端まで：
        {(report.edgeDistance * 100)
          .toFixed(1)} cm
      </div>

      <p
        style={{
          margin:
            "10px 0 0",
          color:
            "rgba(255,255,255,0.67)",
          lineHeight: 1.45,
        }}
      >
        現在は静的な幾何判定です。
        地面反力、運動速度、相手から受ける力は
        まだ含みません。
      </p>
    </section>
  );
}

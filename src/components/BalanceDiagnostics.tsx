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

function supportLabel(
  type:
    BalanceReport[
      "contact"
    ]["type"],
): string {
  switch (type) {
    case "area":
      return "面支持";

    case "line":
      return "線支持";

    case "point":
      return "点支持";

    default:
      return "非接地";
  }
}

export default function BalanceDiagnostics({
  report,
  visible,
}: BalanceDiagnosticsProps) {
  if (
    !visible ||
    !report
  ) {
    return null;
  }

  const status =
    !report.supported
      ? "支持基底面外"
      : report.edgeDistance <
          0.1
        ? "基底面の縁付近"
        : "支持基底面内";

  const statusColor =
    !report.supported
      ? "#ff7777"
      : report.edgeDistance <
          0.1
        ? "#ffd84d"
        : "#70e0a0";

  const maximumPenetration =
    Math.max(
      report.contact.left
        .penetrationDepth,
      report.contact.right
        .penetrationDepth,
    );

  return (
    <section
      style={{
        position: "fixed",
        right: 16,
        bottom: 16,
        zIndex: 1000,
        width:
          "min(340px, calc(100vw - 32px))",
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
          supportLabel(
            report.contact.type,
          )
        }
      </div>

      <div
        style={{
          marginBottom: 4,
        }}
      >
        左足：
        {
          contactLabel(
            report.contact.left.type,
          )
        }
      </div>

      <div
        style={{
          paddingLeft: 12,
          marginBottom: 8,
          color:
            "rgba(255,255,255,0.72)",
        }}
      >
        頂点
        {
          report.contact.left
            .vertexCount
        }
        点 / 辺交点
        {
          report.contact.left
            .edgePointCount
        }
        点 / 合計
        {
          report.contact.left
            .contactPointCount
        }
        点
      </div>

      <div
        style={{
          marginBottom: 4,
        }}
      >
        右足：
        {
          contactLabel(
            report.contact.right.type,
          )
        }
      </div>

      <div
        style={{
          paddingLeft: 12,
          marginBottom: 8,
          color:
            "rgba(255,255,255,0.72)",
        }}
      >
        頂点
        {
          report.contact.right
            .vertexCount
        }
        点 / 辺交点
        {
          report.contact.right
            .edgePointCount
        }
        点 / 合計
        {
          report.contact.right
            .contactPointCount
        }
        点
      </div>

      <div
        style={{
          marginBottom: 5,
        }}
      >
        鉛直補正：
        {
          (
            report.verticalCorrection *
            100
          ).toFixed(2)
        }
        cm
      </div>

      <div
        style={{
          marginBottom: 9,
          color:
            maximumPenetration >
            0.002
              ? "#ff7777"
              : "rgba(255,255,255,0.72)",
          fontWeight:
            maximumPenetration >
            0.002
              ? 700
              : 400,
        }}
      >
        最大貫通：
        {
          (
            maximumPenetration *
            100
          ).toFixed(2)
        }
        cm
        {
          maximumPenetration >
          0.002
            ? " ⚠"
            : ""
        }
      </div>

      <hr
        style={{
          margin: "9px 0",
          border: 0,
          borderTop:
            "1px solid rgba(255,255,255,0.15)",
        }}
      />

      <div>
        重心 X：
        {
          report
            .centerOfMassWorld[0]
            .toFixed(3)
        }
        m
      </div>

      <div>
        重心 Y：
        {
          report
            .centerOfMassWorld[1]
            .toFixed(3)
        }
        m
      </div>

      <div>
        重心 Z：
        {
          report
            .centerOfMassWorld[2]
            .toFixed(3)
        }
        m
      </div>

      <div
        style={{
          marginTop: 7,
        }}
      >
        最寄りの支持端まで：
        {
          (
            report.edgeDistance *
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
            "rgba(255,255,255,0.67)",
          lineHeight: 1.45,
        }}
      >
        足裏頂点と足裏辺の交点から
        支持状態を判定しています。
        現時点では静的な幾何判定です。
      </p>
    </section>
  );
}

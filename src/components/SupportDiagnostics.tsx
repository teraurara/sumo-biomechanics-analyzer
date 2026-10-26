import type {
  SupportReport,
} from "../models/supportReport";

interface SupportDiagnosticsProps {
  report: SupportReport | null;
  visible: boolean;
}

function meters(
  value: number,
): string {
  return `${value.toFixed(3)} m`;
}

function centimeters(
  value: number,
): string {
  return `${(
    value * 100
  ).toFixed(1)} cm`;
}

export default function SupportDiagnostics({
  report,
  visible,
}: SupportDiagnosticsProps) {
  if (!visible || !report) {
    return null;
  }

  const primaryLabel =
    report.primaryFoot === "left"
      ? "左足"
      : report.primaryFoot === "right"
        ? "右足"
        : "なし";

  return (
    <section
      style={{
        position: "fixed",
        left: 16,
        bottom: 16,
        zIndex: 1000,
        width:
          "min(360px, calc(100vw - 32px))",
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
        支持足配置
      </strong>

      <div>
        主支持足：
        {primaryLabel}
      </div>

      <div>
        反対足 X：
        {meters(
          report.secondaryFootWorld[0],
        )}
      </div>

      <div>
        反対足 Z：
        {meters(
          report.secondaryFootWorld[2],
        )}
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
        反対足目標とのX誤差：
        {centimeters(
          report.secondaryOffsetX,
        )}
      </div>

      <div>
        反対足目標とのZ誤差：
        {centimeters(
          report.secondaryOffsetZ,
        )}
      </div>

      <div
        style={{
          marginTop: 6,
          color:
            report.secondaryDistance >
            1.2
              ? "#ff7777"
              : "#70d8e8",
        }}
      >
        反対足の目標誤差：
        {centimeters(
          report.secondaryDistance,
        )}
      </div>

      <div
        style={{
          marginTop: 6,
          color:
            Math.abs(
              report
                .secondaryYawErrorDeg,
            ) > 15
              ? "#ff7777"
              : Math.abs(
                    report
                      .secondaryYawErrorDeg,
                  ) > 5
                ? "#ffd84d"
                : "#70e0a0",
        }}
      >
        反対足の方向誤差：
        {report.secondaryYawErrorDeg
          .toFixed(1)}°
      </div>

      <p
        style={{
          margin:
            "10px 0 0",
          color:
            "rgba(255,255,255,0.68)",
          lineHeight: 1.45,
        }}
      >
        反対足は目標位置へ自動補正されません。
        股関節・膝・足首のバーで
        誤差が小さくなるよう調整してください。
      </p>
    </section>
  );
}

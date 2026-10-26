import type {
  Point3D,
} from "../models/wrestlerPose";

interface JointComparison {
  id: string;
  label: string;
  rendered: Point3D;
  analyzed: Point3D;
}

interface CoordinateDiagnosticsPanelProps {
  comparisons: JointComparison[];
  visible: boolean;
}

function distance(
  first: Point3D,
  second: Point3D,
): number {
  const dx =
    second[0] - first[0];

  const dy =
    second[1] - first[1];

  const dz =
    second[2] - first[2];

  return Math.sqrt(
    dx * dx +
    dy * dy +
    dz * dz,
  );
}

function color(
  value: number,
): string {
  if (value <= 0.01) {
    return "#70e0a0";
  }

  if (value <= 0.03) {
    return "#ffd84d";
  }

  return "#ff7777";
}

export default function CoordinateDiagnosticsPanel({
  comparisons,
  visible,
}: CoordinateDiagnosticsPanelProps) {
  if (!visible) {
    return null;
  }

  const errors =
    comparisons.map(
      (comparison) => ({
        ...comparison,

        error:
          distance(
            comparison.rendered,
            comparison.analyzed,
          ),
      }),
    );

  const maximumError =
    errors.reduce(
      (
        maximum,
        item,
      ) =>
        Math.max(
          maximum,
          item.error,
        ),
      0,
    );

  return (
    <section
      style={{
        position: "fixed",
        top: 16,
        left: "50%",
        transform:
          "translateX(-50%)",
        zIndex: 1000,
        width:
          "min(430px, calc(100vw - 32px))",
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
          marginBottom: 9,
        }}
      >
        描画・解析座標差
      </strong>

      {errors.map(
        (item) => (
          <div
            key={item.id}
            style={{
              display: "flex",
              justifyContent:
                "space-between",
              gap: 12,
              marginBottom: 4,
            }}
          >
            <span>
              {item.label}
            </span>

            <span
              style={{
                color:
                  color(item.error),
                fontVariantNumeric:
                  "tabular-nums",
              }}
            >
              {(item.error * 100)
                .toFixed(1)} cm
            </span>
          </div>
        ),
      )}

      <hr
        style={{
          margin: "9px 0",
          border: 0,
          borderTop:
            "1px solid rgba(255,255,255,0.15)",
        }}
      />

      <div
        style={{
          display: "flex",
          justifyContent:
            "space-between",
          fontWeight: 700,
        }}
      >
        <span>
          最大誤差
        </span>

        <span
          style={{
            color:
              color(maximumError),
          }}
        >
          {(maximumError * 100)
            .toFixed(1)} cm
        </span>
      </div>

      <p
        style={{
          margin:
            "9px 0 0",
          color:
            "rgba(255,255,255,0.68)",
          lineHeight: 1.4,
        }}
      >
        黄色は描画座標、シアンは解析座標です。
        3cm超の部位は解析結果へ影響する可能性があります。
      </p>
    </section>
  );
}

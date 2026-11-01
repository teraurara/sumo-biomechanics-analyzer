import {
  useEffect,
  useState,
} from "react";

export interface PelvisControlValues {
  pelvisHeightOffset: number;
  pelvisLateralOffset: number;
  pelvisForwardOffset: number;

  pelvisForwardTilt: number;
  pelvisSideTilt: number;
  pelvisTwist: number;
}

interface PelvisControlPanelProps {
  visible: boolean;
  values: PelvisControlValues;

  onChange: (
    patch:
      Partial<PelvisControlValues>,
  ) => void;

  onReset: () => void;
  onClose: () => void;
}

interface ControlDefinition {
  key:
    keyof PelvisControlValues;

  label: string;
  minimum: number;
  maximum: number;
  step: number;
  unit: string;
  defaultValue: number;
}

const CONTROLS:
  ControlDefinition[] = [
    {
      key:
        "pelvisHeightOffset",
      label: "上下位置",
      minimum: -0.45,
      maximum: 0.25,
      step: 0.01,
      unit: "m",
      defaultValue: 0,
    },

    {
      key:
        "pelvisLateralOffset",
      label: "左右位置",
      minimum: -0.6,
      maximum: 0.6,
      step: 0.01,
      unit: "m",
      defaultValue: 0,
    },

    {
      key:
        "pelvisForwardOffset",
      label: "前後位置",
      minimum: -0.6,
      maximum: 0.6,
      step: 0.01,
      unit: "m",
      defaultValue: 0,
    },

    {
      key:
        "pelvisForwardTilt",
      label: "前傾・後傾",
      minimum: -90,
      maximum: 90,
      step: 1,
      unit: "°",
      defaultValue: 0,
    },

    {
      key:
        "pelvisSideTilt",
      label: "左右傾斜",
      minimum: -90,
      maximum: 90,
      step: 1,
      unit: "°",
      defaultValue: 0,
    },

    {
      key:
        "pelvisTwist",
      label: "左右回旋",
      minimum: -180,
      maximum: 180,
      step: 1,
      unit: "°",
      defaultValue: 0,
    },
  ];

function clamp(
  value: number,
  minimum: number,
  maximum: number,
): number {
  return Math.min(
    Math.max(
      value,
      minimum,
    ),
    maximum,
  );
}

function PelvisParameterControl({
  control,
  value,
  onChange,
}: {
  control: ControlDefinition;
  value: number;

  onChange: (
    value: number,
  ) => void;
}) {
  const [
    inputText,
    setInputText,
  ] = useState(
    String(value),
  );

  const [
    message,
    setMessage,
  ] = useState("");

  useEffect(() => {
    setInputText(
      String(value),
    );
  }, [
    value,
  ]);

  const commit = () => {
    const parsed =
      Number(inputText);

    if (
      inputText.trim() === "" ||
      !Number.isFinite(parsed)
    ) {
      setInputText(
        String(value),
      );

      setMessage(
        "有限の数値を入力してください。",
      );

      return;
    }

    const nextValue =
      clamp(
        parsed,
        control.minimum,
        control.maximum,
      );

    onChange(nextValue);

    setInputText(
      String(nextValue),
    );

    setMessage(
      parsed === nextValue
        ? ""
        : `${control.minimum}〜${control.maximum}${control.unit}へ補正しました。`,
    );
  };

  return (
    <div
      style={{
        marginBottom: 15,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent:
            "space-between",
          gap: 10,
          marginBottom: 6,
        }}
      >
        <label
          htmlFor={
            `pelvis-${control.key}`
          }
          style={{
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          {control.label}
        </label>

        <button
          type="button"
          onClick={() => {
            onChange(
              control.defaultValue,
            );

            setMessage("");
          }}
          style={{
            border:
              "1px solid rgba(255,255,255,0.16)",
            borderRadius: 6,
            padding: "4px 8px",
            background:
              "rgba(255,255,255,0.08)",
            color: "#ffffff",
            cursor: "pointer",
            fontSize: 12,
          }}
        >
          既定値
        </button>
      </div>

      <input
        type="range"
        min={control.minimum}
        max={control.maximum}
        step={control.step}
        value={value}
        aria-label={
          `${control.label}スライダー`
        }
        onChange={(event) => {
          const nextValue =
            Number(
              event.target.value,
            );

          if (
            Number.isFinite(
              nextValue,
            )
          ) {
            onChange(nextValue);
            setMessage("");
          }
        }}
        onDoubleClick={() => {
          onChange(
            control.defaultValue,
          );
        }}
        style={{
          width: "100%",
          accentColor: "#ff8c00",
        }}
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "minmax(0, 1fr) auto",
          alignItems: "center",
          gap: 8,
          marginTop: 7,
        }}
      >
        <input
          id={
            `pelvis-${control.key}`
          }
          type="number"
          min={control.minimum}
          max={control.maximum}
          step={control.step}
          value={inputText}
          onChange={(event) => {
            setInputText(
              event.target.value,
            );

            setMessage("");
          }}
          onBlur={commit}
          onKeyDown={(event) => {
            if (
              event.key === "Enter"
            ) {
              event.preventDefault();
              commit();
              event.currentTarget.blur();
            }

            if (
              event.key === "Escape"
            ) {
              setInputText(
                String(value),
              );

              setMessage("");
              event.currentTarget.blur();
            }
          }}
          style={{
            minWidth: 0,
            width: "100%",
            boxSizing: "border-box",
            border:
              "1px solid rgba(255,255,255,0.2)",
            borderRadius: 7,
            padding: "7px 9px",
            background:
              "rgba(0,0,0,0.28)",
            color: "#ffffff",
            fontVariantNumeric:
              "tabular-nums",
          }}
        />

        <span
          style={{
            minWidth: 22,
            color:
              "rgba(255,255,255,0.72)",
          }}
        >
          {control.unit}
        </span>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent:
            "space-between",
          marginTop: 5,
          color:
            "rgba(255,255,255,0.58)",
          fontSize: 11,
        }}
      >
        <span>
          {control.minimum}
          {control.unit}
        </span>

        <span>
          現在値：
          {value.toFixed(
            control.unit === "m"
              ? 3
              : 1,
          )}
          {control.unit}
        </span>

        <span>
          {control.maximum}
          {control.unit}
        </span>
      </div>

      {message && (
        <p
          role="status"
          style={{
            margin: "5px 0 0",
            color: "#ffd84d",
            fontSize: 11,
          }}
        >
          {message}
        </p>
      )}
    </div>
  );
}

export default function PelvisControlPanel({
  visible,
  values,
  onChange,
  onReset,
  onClose,
}: PelvisControlPanelProps) {
  if (!visible) {
    return null;
  }

  return (
    <section
      style={{
        position: "fixed",
        top: 16,
        left: 16,
        zIndex: 1002,
        width:
          "min(370px, calc(100vw - 32px))",
        maxHeight:
          "calc(100vh - 32px)",
        overflowY: "auto",
        boxSizing: "border-box",
        padding: 16,
        borderRadius: 12,
        background:
          "rgba(20, 24, 30, 0.97)",
        border:
          "1px solid rgba(255,140,0,0.45)",
        boxShadow:
          "0 12px 32px rgba(0,0,0,0.45)",
        color: "#ffffff",
        fontFamily:
          "system-ui, sans-serif",
      }}
      aria-label="骨盤パラメータ"
    >
      <header
        style={{
          display: "flex",
          justifyContent:
            "space-between",
          alignItems: "center",
          gap: 12,
          marginBottom: 14,
        }}
      >
        <div>
          <strong>
            骨盤
          </strong>

          <div
            style={{
              marginTop: 3,
              color:
                "rgba(255,255,255,0.62)",
              fontSize: 11,
            }}
          >
            位置と回転を数値指定
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          style={{
            border: 0,
            borderRadius: 6,
            padding: "6px 10px",
            background:
              "rgba(255,255,255,0.12)",
            color: "#ffffff",
            cursor: "pointer",
          }}
        >
          閉じる
        </button>
      </header>

      {CONTROLS.map(
        (control) => (
          <PelvisParameterControl
            key={control.key}
            control={control}
            value={
              values[
                control.key
              ]
            }
            onChange={(
              nextValue,
            ) => {
              onChange({
                [control.key]:
                  nextValue,
              });
            }}
          />
        ),
      )}

      <button
        type="button"
        onClick={onReset}
        style={{
          width: "100%",
          border:
            "1px solid rgba(255,255,255,0.2)",
          borderRadius: 7,
          padding: "9px 10px",
          background:
            "rgba(255,140,0,0.18)",
          color: "#ffffff",
          cursor: "pointer",
        }}
      >
        骨盤をリセット
      </button>
    </section>
  );
}

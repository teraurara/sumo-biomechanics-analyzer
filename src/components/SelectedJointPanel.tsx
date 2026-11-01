import {
  useEffect,
  useState,
} from "react";

import {
  DEFAULT_POSE_PARAMETERS,
  type PoseParameters,
} from "../models/poseParameters";

type ParameterKey =
  keyof PoseParameters;

interface NumericControlDefinition {
  key: ParameterKey;
  label: string;
  minimum: number;
  maximum: number;
  step: number;
  unit: string;
}

interface JointPanelDefinition {
  title: string;
  controls:
    NumericControlDefinition[];
}

interface SelectedJointPanelProps {
  selectedJoint: string | null;
  values: PoseParameters;

  onChange: (
    patch:
      Partial<PoseParameters>,
  ) => void;

  onReset: (
    keys: ParameterKey[],
  ) => void;

  onClose: () => void;
}

function angle(
  key: ParameterKey,
  label: string,
  minimum = -180,
  maximum = 180,
): NumericControlDefinition {
  return {
    key,
    label,
    minimum,
    maximum,
    step: 1,
    unit: "°",
  };
}

function flexion(
  key: ParameterKey,
  label: string,
  maximum = 180,
): NumericControlDefinition {
  return {
    key,
    label,
    minimum: 0,
    maximum,
    step: 1,
    unit: "°",
  };
}

const JOINT_PANELS: Record<
  string,
  JointPanelDefinition
> = {
  lowerSpine: {
    title: "体幹基部",
    controls: [
      angle(
        "lowerSpineFlexion",
        "前屈・後屈",
      ),
      angle(
        "lowerSpineSideBend",
        "左右側屈",
      ),
      angle(
        "lowerSpineTwist",
        "左右回旋",
      ),
    ],
  },

  upperSpine: {
    title: "上部体幹",
    controls: [
      angle(
        "upperSpineFlexion",
        "前屈・後屈",
      ),
      angle(
        "upperSpineSideBend",
        "左右側屈",
      ),
      angle(
        "upperSpineTwist",
        "左右回旋",
      ),
    ],
  },

  neck: {
    title: "首",
    controls: [
      angle(
        "neckFlexion",
        "前屈・後屈",
      ),
      angle(
        "neckSideBend",
        "左右側屈",
      ),
      angle(
        "neckTwist",
        "左右回旋",
      ),
    ],
  },

  leftShoulder: {
    title: "左肩",
    controls: [
      angle(
        "leftShoulderFlexion",
        "屈曲・伸展",
      ),
      angle(
        "leftShoulderAbduction",
        "外転・内転",
      ),
      angle(
        "leftShoulderRotation",
        "内旋・外旋",
      ),
    ],
  },

  rightShoulder: {
    title: "右肩",
    controls: [
      angle(
        "rightShoulderFlexion",
        "屈曲・伸展",
      ),
      angle(
        "rightShoulderAbduction",
        "外転・内転",
      ),
      angle(
        "rightShoulderRotation",
        "内旋・外旋",
      ),
    ],
  },

  leftElbow: {
    title: "左肘・前腕",
    controls: [
      flexion(
        "leftElbowFlexion",
        "肘屈曲",
        160,
      ),
      angle(
        "leftForearmRotation",
        "前腕回内・回外",
        -180,
        180,
      ),
    ],
  },

  rightElbow: {
    title: "右肘・前腕",
    controls: [
      flexion(
        "rightElbowFlexion",
        "肘屈曲",
        160,
      ),
      angle(
        "rightForearmRotation",
        "前腕回内・回外",
        -180,
        180,
      ),
    ],
  },

  leftWrist: {
    title: "左手首",
    controls: [
      angle(
        "leftWristFlexion",
        "掌屈・背屈",
        -90,
        90,
      ),
      angle(
        "leftWristDeviation",
        "橈屈・尺屈",
        -60,
        60,
      ),
    ],
  },

  rightWrist: {
    title: "右手首",
    controls: [
      angle(
        "rightWristFlexion",
        "掌屈・背屈",
        -90,
        90,
      ),
      angle(
        "rightWristDeviation",
        "橈屈・尺屈",
        -60,
        60,
      ),
    ],
  },

  leftHip: {
    title: "左股関節",
    controls: [
      angle(
        "leftHipFlexion",
        "屈曲・伸展",
      ),
      angle(
        "leftHipAbduction",
        "外転・内転",
      ),
      angle(
        "leftHipRotation",
        "内旋・外旋",
      ),
    ],
  },

  rightHip: {
    title: "右股関節",
    controls: [
      angle(
        "rightHipFlexion",
        "屈曲・伸展",
      ),
      angle(
        "rightHipAbduction",
        "外転・内転",
      ),
      angle(
        "rightHipRotation",
        "内旋・外旋",
      ),
    ],
  },

  leftKnee: {
    title: "左膝",
    controls: [
      flexion(
        "leftKneeFlexion",
        "膝屈曲",
        160,
      ),
    ],
  },

  rightKnee: {
    title: "右膝",
    controls: [
      flexion(
        "rightKneeFlexion",
        "膝屈曲",
        160,
      ),
    ],
  },

  leftAnkle: {
    title: "左足首・足部",
    controls: [
      angle(
        "leftAnkleFlexion",
        "底屈・背屈",
        -90,
        90,
      ),
      angle(
        "leftAnkleInversion",
        "内反・外反",
        -60,
        60,
      ),
      angle(
        "leftFootRotation",
        "足部内旋・外旋",
        -180,
        180,
      ),
    ],
  },

  rightAnkle: {
    title: "右足首・足部",
    controls: [
      angle(
        "rightAnkleFlexion",
        "底屈・背屈",
        -90,
        90,
      ),
      angle(
        "rightAnkleInversion",
        "内反・外反",
        -60,
        60,
      ),
      angle(
        "rightFootRotation",
        "足部内旋・外旋",
        -180,
        180,
      ),
    ],
  },
};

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

function numericValue(
  values: PoseParameters,
  key: ParameterKey,
): number {
  const value =
    values[key];

  return typeof value === "number" &&
    Number.isFinite(value)
    ? value
    : 0;
}

interface ParameterControlProps {
  control:
    NumericControlDefinition;

  value: number;

  onChange: (
    value: number,
  ) => void;

  onReset: () => void;
}

function ParameterControl({
  control,
  value,
  onChange,
  onReset,
}: ParameterControlProps) {
  const [
    inputText,
    setInputText,
  ] = useState(
    String(value),
  );

  const [
    validationMessage,
    setValidationMessage,
  ] = useState("");

  useEffect(() => {
    setInputText(
      String(value),
    );
  }, [
    value,
  ]);

  const commitInput = () => {
    const parsed =
      Number(inputText);

    if (
      inputText.trim() === "" ||
      !Number.isFinite(parsed)
    ) {
      setValidationMessage(
        "有限の数値を入力してください。",
      );

      setInputText(
        String(value),
      );

      return;
    }

    const clamped =
      clamp(
        parsed,
        control.minimum,
        control.maximum,
      );

    onChange(clamped);

    setInputText(
      String(clamped),
    );

    setValidationMessage(
      parsed === clamped
        ? ""
        : `${control.minimum}〜${control.maximum}${control.unit}へ補正しました。`,
    );
  };

  return (
    <div
      style={{
        marginBottom: 16,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent:
            "space-between",
          gap: 12,
          marginBottom: 7,
        }}
      >
        <label
          htmlFor={
            `joint-input-${String(
              control.key,
            )}`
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
          onClick={onReset}
          title="このパラメータを初期値へ戻す"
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
          const next =
            Number(
              event.target.value,
            );

          if (
            Number.isFinite(next)
          ) {
            onChange(next);
            setValidationMessage("");
          }
        }}
        onDoubleClick={onReset}
        style={{
          width: "100%",
          accentColor: "#36c6b0",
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
            `joint-input-${String(
              control.key,
            )}`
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

            setValidationMessage("");
          }}
          onBlur={commitInput}
          onKeyDown={(event) => {
            if (
              event.key === "Enter"
            ) {
              event.preventDefault();
              commitInput();
              event.currentTarget.blur();
            }

            if (
              event.key === "Escape"
            ) {
              setInputText(
                String(value),
              );

              setValidationMessage("");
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
          gap: 10,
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
          {value.toFixed(1)}
          {control.unit}
        </span>

        <span>
          {control.maximum}
          {control.unit}
        </span>
      </div>

      {validationMessage && (
        <p
          role="status"
          style={{
            margin: "5px 0 0",
            color: "#ffd84d",
            fontSize: 11,
            lineHeight: 1.4,
          }}
        >
          {validationMessage}
        </p>
      )}
    </div>
  );
}

export default function SelectedJointPanel({
  selectedJoint,
  values,
  onChange,
  onReset,
  onClose,
}: SelectedJointPanelProps) {
  if (!selectedJoint) {
    return null;
  }

  const definition =
    JOINT_PANELS[selectedJoint];

  if (!definition) {
    return null;
  }

  const controlKeys =
    definition.controls.map(
      (control) =>
        control.key,
    );

  return (
    <section
      style={{
        position: "fixed",
        top: 16,
        left: 16,
        zIndex: 1000,
        width:
          "min(360px, calc(100vw - 32px))",
        maxHeight:
          "calc(100vh - 32px)",
        overflowY: "auto",
        boxSizing: "border-box",
        padding: 16,
        borderRadius: 12,
        background:
          "rgba(20, 24, 30, 0.96)",
        border:
          "1px solid rgba(255,255,255,0.18)",
        boxShadow:
          "0 12px 32px rgba(0,0,0,0.42)",
        color: "#ffffff",
        fontFamily:
          "system-ui, sans-serif",
      }}
      aria-label={
        `${definition.title}パラメータ`
      }
    >
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent:
            "space-between",
          gap: 12,
          marginBottom: 14,
        }}
      >
        <div>
          <strong
            style={{
              display: "block",
            }}
          >
            {definition.title}
          </strong>

          <span
            style={{
              display: "block",
              marginTop: 3,
              color:
                "rgba(255,255,255,0.62)",
              fontSize: 11,
            }}
          >
            数値入力はEnterで確定
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          style={{
            border: 0,
            background:
              "rgba(255,255,255,0.12)",
            color: "#ffffff",
            borderRadius: 6,
            padding: "6px 10px",
            cursor: "pointer",
          }}
        >
          閉じる
        </button>
      </header>

      {definition.controls.map(
        (control) => {
          const value =
            numericValue(
              values,
              control.key,
            );

          return (
            <ParameterControl
              key={
                String(control.key)
              }
              control={control}
              value={value}
              onChange={(
                nextValue,
              ) => {
                onChange({
                  [control.key]:
                    nextValue,
                });
              }}
              onReset={() => {
                const defaultValue =
                  DEFAULT_POSE_PARAMETERS[
                    control.key
                  ];

                if (
                  typeof defaultValue ===
                    "number" &&
                  Number.isFinite(
                    defaultValue,
                  )
                ) {
                  onChange({
                    [control.key]:
                      defaultValue,
                  });
                }
              }}
            />
          );
        },
      )}

      <div
        style={{
          display: "flex",
          gap: 8,
          marginTop: 4,
          paddingTop: 12,
          borderTop:
            "1px solid rgba(255,255,255,0.12)",
        }}
      >
        <button
          type="button"
          onClick={() => {
            onReset(
              controlKeys,
            );
          }}
          style={{
            flex: 1,
            border:
              "1px solid rgba(255,255,255,0.2)",
            borderRadius: 7,
            padding: "8px 10px",
            background:
              "rgba(255,140,0,0.17)",
            color: "#ffffff",
            cursor: "pointer",
          }}
        >
          この関節をリセット
        </button>
      </div>

      <p
        style={{
          margin:
            "10px 0 0",
          color:
            "rgba(255,255,255,0.65)",
          fontSize: 11,
          lineHeight: 1.45,
        }}
      >
        スライダーをダブルクリックしても、
        その項目を既定値へ戻せます。
      </p>
    </section>
  );
}

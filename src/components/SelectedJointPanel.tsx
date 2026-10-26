import type {
  PoseParameters,
} from "../models/poseParameters";

type ParameterKey =
  keyof PoseParameters;

interface ControlDefinition {
  key: ParameterKey;
  label: string;
  min: number;
  max: number;
  step: number;
}

interface SelectedJointPanelProps {
  selectedJoint: string | null;
  values: PoseParameters;
  onChange: (
    patch: Partial<PoseParameters>,
  ) => void;
  onClose: () => void;
}

interface JointPanelDefinition {
  title: string;
  controls: ControlDefinition[];
}

const angle = (
  key: ParameterKey,
  label: string,
): ControlDefinition => ({
  key,
  label,
  min: -180,
  max: 180,
  step: 1,
});

const flexion = (
  key: ParameterKey,
  label: string,
): ControlDefinition => ({
  key,
  label,
  min: 0,
  max: 180,
  step: 1,
});

const JOINT_PANELS: Record<
  string,
  JointPanelDefinition
> = {
  lowerSpine: {
    title: "体幹基部",
    controls: [
      angle(
        "lowerSpineFlexion",
        "前後屈",
      ),
      angle(
        "lowerSpineSideBend",
        "側屈",
      ),
      angle(
        "lowerSpineTwist",
        "回旋",
      ),
    ],
  },

  upperSpine: {
    title: "上部体幹",
    controls: [
      angle(
        "upperSpineFlexion",
        "前後屈",
      ),
      angle(
        "upperSpineSideBend",
        "側屈",
      ),
      angle(
        "upperSpineTwist",
        "回旋",
      ),
    ],
  },

  neck: {
    title: "首",
    controls: [
      angle(
        "neckFlexion",
        "前後屈",
      ),
      angle(
        "neckSideBend",
        "側屈",
      ),
      angle(
        "neckTwist",
        "回旋",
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
      ),
      angle(
        "leftForearmRotation",
        "前腕回内・回外",
      ),
    ],
  },

  rightElbow: {
    title: "右肘・前腕",
    controls: [
      flexion(
        "rightElbowFlexion",
        "肘屈曲",
      ),
      angle(
        "rightForearmRotation",
        "前腕回内・回外",
      ),
    ],
  },

  leftWrist: {
    title: "左手首",
    controls: [
      angle(
        "leftWristFlexion",
        "掌屈・背屈",
      ),
      angle(
        "leftWristDeviation",
        "橈屈・尺屈",
      ),
    ],
  },

  rightWrist: {
    title: "右手首",
    controls: [
      angle(
        "rightWristFlexion",
        "掌屈・背屈",
      ),
      angle(
        "rightWristDeviation",
        "橈屈・尺屈",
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
      ),
    ],
  },

  rightKnee: {
    title: "右膝",
    controls: [
      flexion(
        "rightKneeFlexion",
        "膝屈曲",
      ),
    ],
  },

  leftAnkle: {
    title: "左足首・足部",
    controls: [
      angle(
        "leftAnkleFlexion",
        "底屈・背屈",
      ),
      angle(
        "leftAnkleInversion",
        "内反・外反",
      ),
      angle(
        "leftFootRotation",
        "足部内旋・外旋",
      ),
    ],
  },

  rightAnkle: {
    title: "右足首・足部",
    controls: [
      angle(
        "rightAnkleFlexion",
        "底屈・背屈",
      ),
      angle(
        "rightAnkleInversion",
        "内反・外反",
      ),
      angle(
        "rightFootRotation",
        "足部内旋・外旋",
      ),
    ],
  },
};

export default function SelectedJointPanel({
  selectedJoint,
  values,
  onChange,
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

  return (
    <section
      style={{
        position: "fixed",
        top: 16,
        left: 16,
        zIndex: 1000,
        width: "min(340px, calc(100vw - 32px))",
        padding: 16,
        borderRadius: 12,
        background:
          "rgba(20, 24, 30, 0.94)",
        border:
          "1px solid rgba(255, 255, 255, 0.18)",
        boxShadow:
          "0 12px 32px rgba(0, 0, 0, 0.4)",
        color: "#ffffff",
        fontFamily:
          "system-ui, sans-serif",
      }}
      aria-label={
        `${definition.title} パラメータ`
      }
    >
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent:
            "space-between",
          marginBottom: 14,
        }}
      >
        <strong>
          {definition.title}
        </strong>

        <button
          type="button"
          onClick={onClose}
          style={{
            border: 0,
            background:
              "rgba(255,255,255,0.12)",
            color: "#ffffff",
            borderRadius: 6,
            padding: "5px 9px",
            cursor: "pointer",
          }}
        >
          閉じる
        </button>
      </header>

      {definition.controls.map(
        (control) => {
          const rawValue =
            values[control.key];

          const value =
            typeof rawValue === "number"
              ? rawValue
              : 0;

          return (
            <label
              key={control.key}
              style={{
                display: "block",
                marginBottom: 14,
              }}
            >
              <span
                style={{
                  display: "flex",
                  justifyContent:
                    "space-between",
                  gap: 12,
                  marginBottom: 6,
                  fontSize: 13,
                }}
              >
                <span>
                  {control.label}
                </span>

                <span>
                  {value.toFixed(0)}°
                </span>
              </span>

              <input
                type="range"
                min={control.min}
                max={control.max}
                step={control.step}
                value={value}
                onChange={(event) => {
                  onChange({
                    [control.key]:
                      Number(
                        event.target.value,
                      ),
                  });
                }}
                style={{
                  width: "100%",
                }}
              />
            </label>
          );
        },
      )}

      <p
        style={{
          margin: 0,
          fontSize: 12,
          lineHeight: 1.5,
          color:
            "rgba(255,255,255,0.7)",
        }}
      >
        選択中の関節だけを表示しています。
        値はLevaの関節パラメータと同期します。
      </p>
    </section>
  );
}

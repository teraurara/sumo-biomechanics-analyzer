interface JointTargetSelectorProps {
  activeWrestler:
    "subject" | "object";

  selectedJoint:
    string | null;

  onSelectJoint: (
    jointName:
      string | null,
  ) => void;
}

const JOINT_OPTIONS = [
  ["", "関節を選択"],
  ["pelvis", "骨盤"],
  ["lowerSpine", "体幹基部"],
  ["upperSpine", "上部体幹"],
  ["neck", "首"],

  ["leftShoulder", "左肩"],
  ["leftElbow", "左肘・前腕"],
  ["leftWrist", "左手首"],

  ["rightShoulder", "右肩"],
  ["rightElbow", "右肘・前腕"],
  ["rightWrist", "右手首"],

  ["leftHip", "左股関節"],
  ["leftKnee", "左膝"],
  ["leftAnkle", "左足首・足部"],

  ["rightHip", "右股関節"],
  ["rightKnee", "右膝"],
  ["rightAnkle", "右足首・足部"],
] as const;

export default function JointTargetSelector({
  activeWrestler,
  selectedJoint,
  onSelectJoint,
}: JointTargetSelectorProps) {
  return (
    <section
      aria-label="関節編集対象"
      style={{
        position: "fixed",
        top: 76,
        left: 16,
        zIndex: 15000,
        width:
          "min(280px, calc(100vw - 32px))",
        boxSizing: "border-box",
        padding: 11,
        border:
          activeWrestler === "subject"
            ? "1px solid rgba(255,140,0,0.7)"
            : "1px solid rgba(74,168,255,0.8)",
        borderRadius: 10,
        background:
          "rgba(15,19,25,0.97)",
        boxShadow:
          "0 8px 24px rgba(0,0,0,0.48)",
        color: "#ffffff",
        fontFamily:
          "system-ui, sans-serif",
        pointerEvents: "auto",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent:
            "space-between",
          alignItems: "center",
          gap: 8,
          marginBottom: 8,
        }}
      >
        <strong
          style={{
            fontSize: 13,
          }}
        >
          {activeWrestler === "subject"
            ? "主体力士"
            : "客体力士"}
        </strong>

        <span
          style={{
            color:
              activeWrestler === "subject"
                ? "#ffb45c"
                : "#75bdff",
            fontSize: 11,
            fontWeight: 700,
          }}
        >
          編集中
        </span>
      </div>

      <label
        htmlFor="joint-target-selector"
        style={{
          display: "block",
          marginBottom: 5,
          color:
            "rgba(255,255,255,0.7)",
          fontSize: 11,
        }}
      >
        編集関節
      </label>

      <select
        id="joint-target-selector"
        value={
          selectedJoint ?? ""
        }
        onChange={(event) => {
          const value =
            event.target.value;

          onSelectJoint(
            value || null,
          );
        }}
        style={{
          width: "100%",
          boxSizing: "border-box",
          border:
            "1px solid rgba(255,255,255,0.24)",
          borderRadius: 7,
          padding: "8px 9px",
          background: "#252b34",
          color: "#ffffff",
          cursor: "pointer",
        }}
      >
        {JOINT_OPTIONS.map(
          ([
            value,
            label,
          ]) => (
            <option
              key={
                value || "none"
              }
              value={value}
            >
              {label}
            </option>
          ),
        )}
      </select>
    </section>
  );
}

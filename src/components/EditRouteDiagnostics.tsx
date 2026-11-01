import type {
  PoseParameters,
} from "../models/poseParameters";

interface EditRouteDiagnosticsProps {
  activeWrestler:
    "subject" | "object";

  selectedJoint:
    string | null;

  subjectPose:
    PoseParameters;

  objectPose:
    PoseParameters;
}

export default function EditRouteDiagnostics({
  activeWrestler,
  selectedJoint,
  subjectPose,
  objectPose,
}: EditRouteDiagnosticsProps) {
  return (
    <section
      aria-label="編集経路診断"
      style={{
        position: "fixed",
        left: 16,
        bottom: 16,
        zIndex: 30000,
        width:
          "min(390px, calc(100vw - 32px))",
        boxSizing: "border-box",
        padding: 12,
        border:
          "1px solid rgba(255,216,77,0.55)",
        borderRadius: 9,
        background:
          "rgba(15,19,25,0.97)",
        color: "#ffffff",
        fontFamily:
          "ui-monospace, SFMono-Regular, Menlo, monospace",
        fontSize: 12,
        lineHeight: 1.5,
        pointerEvents: "none",
      }}
    >
      <strong
        style={{
          color: "#ffd84d",
        }}
      >
        編集経路診断
      </strong>

      <div>
        編集対象：
        {activeWrestler}
      </div>

      <div>
        選択関節：
        {selectedJoint ?? "null"}
      </div>

      <div>
        主体・左肩屈曲：
        {subjectPose
          .leftShoulderFlexion}
      </div>

      <div>
        客体・左肩屈曲：
        {objectPose
          .leftShoulderFlexion}
      </div>

      <div>
        主体・左膝屈曲：
        {subjectPose
          .leftKneeFlexion}
      </div>

      <div>
        客体・左膝屈曲：
        {objectPose
          .leftKneeFlexion}
      </div>
    </section>
  );
}

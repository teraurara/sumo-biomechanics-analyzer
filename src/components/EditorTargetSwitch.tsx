import type {
  WrestlerEditorTarget,
} from "../models/wrestlerEditorState";

interface EditorTargetSwitchProps {
  value:
    WrestlerEditorTarget;

  onChange: (
    target:
      WrestlerEditorTarget,
  ) => void;
}

export default function EditorTargetSwitch({
  value,
  onChange,
}: EditorTargetSwitchProps) {
  return (
    <section
      aria-label="編集対象切替"
      style={{
        position: "fixed",
        top: 16,
        left: "50%",
        transform:
          "translateX(-50%)",
        zIndex: 10000,
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: 8,
        border:
          "1px solid rgba(255,255,255,0.35)",
        borderRadius: 10,
        background:
          "rgba(18,23,30,0.98)",
        boxShadow:
          "0 8px 28px rgba(0,0,0,0.55)",
        color: "#ffffff",
        fontFamily:
          "system-ui, sans-serif",
        pointerEvents: "auto",
      }}
    >
      <span
        style={{
          margin: "0 4px",
          color:
            "rgba(255,255,255,0.75)",
          fontSize: 12,
          whiteSpace: "nowrap",
        }}
      >
        編集対象
      </span>

      <button
        type="button"
        aria-pressed={
          value === "subject"
        }
        onClick={() => {
          onChange("subject");
        }}
        style={{
          border:
            value === "subject"
              ? "1px solid #ffffff"
              : "1px solid rgba(255,255,255,0.18)",
          borderRadius: 7,
          padding: "8px 14px",
          background:
            value === "subject"
              ? "#a85800"
              : "rgba(255,255,255,0.07)",
          color: "#ffffff",
          cursor: "pointer",
          fontWeight:
            value === "subject"
              ? 700
              : 400,
          whiteSpace: "nowrap",
        }}
      >
        主体力士
      </button>

      <button
        type="button"
        aria-pressed={
          value === "object"
        }
        onClick={() => {
          onChange("object");
        }}
        style={{
          border:
            value === "object"
              ? "1px solid #ffffff"
              : "1px solid rgba(255,255,255,0.18)",
          borderRadius: 7,
          padding: "8px 14px",
          background:
            value === "object"
              ? "#176fab"
              : "rgba(255,255,255,0.07)",
          color: "#ffffff",
          cursor: "pointer",
          fontWeight:
            value === "object"
              ? 700
              : 400,
          whiteSpace: "nowrap",
        }}
      >
        客体力士
      </button>
    </section>
  );
}

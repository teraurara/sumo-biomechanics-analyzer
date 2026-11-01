export type AnalysisPanelMode =
  | "none"
  | "balance"
  | "load"
  | "anomaly";

export type WorkspaceViewMode =
  | "edit"
  | "analysis"
  | "focus";

interface WorkspaceToolbarProps {
  activeWrestler:
    "subject" | "object";

  onActiveWrestlerChange: (
    value:
      "subject" | "object",
  ) => void;

  viewMode:
    WorkspaceViewMode;

  onViewModeChange: (
    value:
      WorkspaceViewMode,
  ) => void;

  analysisPanel:
    AnalysisPanelMode;

  onAnalysisPanelChange: (
    value:
      AnalysisPanelMode,
  ) => void;

  showForceVectors: boolean;

  onShowForceVectorsChange: (
    value: boolean,
  ) => void;
}

const buttonStyle = (
  selected: boolean,
  color: string,
) => ({
  border: selected
    ? "1px solid rgba(255,255,255,0.75)"
    : "1px solid rgba(255,255,255,0.15)",

  borderRadius: 7,
  padding: "7px 11px",

  background: selected
    ? color
    : "rgba(255,255,255,0.05)",

  color: "#ffffff",
  cursor: "pointer",

  fontWeight: selected
    ? 700
    : 400,

  whiteSpace:
    "nowrap" as const,
});

export default function WorkspaceToolbar({
  activeWrestler,
  onActiveWrestlerChange,
  viewMode,
  onViewModeChange,
  analysisPanel,
  onAnalysisPanelChange,
  showForceVectors,
  onShowForceVectorsChange,
}: WorkspaceToolbarProps) {
  if (viewMode === "focus") {
    return (
      <section
        aria-label="集中表示操作"
        style={{
          position: "fixed",
          top: 12,
          right: 12,
          zIndex: 20000,
          padding: 7,
          borderRadius: 9,
          background:
            "rgba(15,19,25,0.78)",
          border:
            "1px solid rgba(255,255,255,0.18)",
          color: "#ffffff",
          fontFamily:
            "system-ui, sans-serif",
        }}
      >
        <button
          type="button"
          onClick={() => {
            onViewModeChange(
              "edit",
            );
          }}
          title="編集画面へ戻る（Esc）"
          style={{
            border:
              "1px solid rgba(255,255,255,0.2)",
            borderRadius: 7,
            padding: "7px 10px",
            background:
              "rgba(0,0,0,0.45)",
            color: "#ffffff",
            cursor: "pointer",
          }}
        >
          編集画面へ戻る
        </button>
      </section>
    );
  }

  return (
    <section
      aria-label="編集・解析ツールバー"
      style={{
        position: "fixed",
        top: 10,
        left: "50%",
        transform:
          "translateX(-50%)",
        zIndex: 20000,

        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: 7,

        maxWidth:
          "calc(100vw - 20px)",

        boxSizing: "border-box",
        padding: 8,

        border:
          "1px solid rgba(255,255,255,0.25)",
        borderRadius: 12,

        background:
          "rgba(15,19,25,0.96)",

        boxShadow:
          "0 8px 28px rgba(0,0,0,0.5)",

        color: "#ffffff",

        fontFamily:
          "system-ui, sans-serif",

        pointerEvents: "auto",
      }}
    >
      <span
        style={{
          color:
            "rgba(255,255,255,0.65)",
          fontSize: 11,
          fontWeight: 700,
        }}
      >
        編集対象
      </span>

      <button
        type="button"
        aria-pressed={
          activeWrestler ===
          "subject"
        }
        onClick={() => {
          onActiveWrestlerChange(
            "subject",
          );
        }}
        style={
          buttonStyle(
            activeWrestler ===
              "subject",
            "#9a5200",
          )
        }
      >
        主体
      </button>

      <button
        type="button"
        aria-pressed={
          activeWrestler ===
          "object"
        }
        onClick={() => {
          onActiveWrestlerChange(
            "object",
          );
        }}
        style={
          buttonStyle(
            activeWrestler ===
              "object",
            "#176fab",
          )
        }
      >
        客体
      </button>

      <span
        style={{
          width: 1,
          height: 25,
          background:
            "rgba(255,255,255,0.18)",
        }}
      />

      <span
        style={{
          color:
            "rgba(255,255,255,0.65)",
          fontSize: 11,
          fontWeight: 700,
        }}
      >
        表示
      </span>

      <button
        type="button"
        onClick={() => {
          onViewModeChange(
            "edit",
          );
        }}
        style={
          buttonStyle(
            viewMode === "edit",
            "#6150a8",
          )
        }
      >
        編集
      </button>

      <button
        type="button"
        onClick={() => {
          onViewModeChange(
            "analysis",
          );
        }}
        style={
          buttonStyle(
            viewMode ===
              "analysis",
            "#287d69",
          )
        }
      >
        解析
      </button>

      <button
        type="button"
        onClick={() => {
          onViewModeChange(
            "focus",
          );
        }}
        style={
          buttonStyle(
            false,
            "#444444",
          )
        }
        title="メニューを隠す（F）"
      >
        集中
      </button>

      {viewMode ===
        "analysis" && (
        <>
          <span
            style={{
              width: 1,
              height: 25,
              background:
                "rgba(255,255,255,0.18)",
            }}
          />

          <select
            value={
              analysisPanel
            }
            onChange={(event) => {
              onAnalysisPanelChange(
                event.target
                  .value as
                  AnalysisPanelMode,
              );
            }}
            aria-label="解析表示"
            style={{
              border:
                "1px solid rgba(255,255,255,0.2)",
              borderRadius: 7,
              padding: "7px 8px",
              background: "#252b34",
              color: "#ffffff",
              cursor: "pointer",
            }}
          >
            <option value="none">
              解析非表示
            </option>

            <option value="balance">
              静的安定性
            </option>

            <option value="load">
              荷重・地面反力
            </option>

            <option value="anomaly">
              異常診断
            </option>
          </select>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              padding:
                "6px 8px",

              borderRadius: 7,

              background:
                showForceVectors
                  ? "rgba(54,198,176,0.2)"
                  : "rgba(255,255,255,0.05)",

              fontSize: 11,
              cursor: "pointer",
              userSelect: "none",
            }}
          >
            <input
              type="checkbox"
              checked={
                showForceVectors
              }
              onChange={(
                event,
              ) => {
                onShowForceVectorsChange(
                  event.target
                    .checked,
                );
              }}
            />

            反力
          </label>
        </>
      )}
    </section>
  );
}

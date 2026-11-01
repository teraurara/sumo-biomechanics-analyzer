import {
  useEffect,
  useState,
} from "react";

import type {
  PoseParameters,
} from "../models/poseParameters";

import {
  decodePoseArray,
  encodePoseArray,
  formatPoseArray,
  POSE_ARRAY_LENGTH,
  POSE_ARRAY_VERSION,
  type PelvisArrayValues,
} from "../models/poseArray";

interface PoseArrayPanelProps {
  poseParameters:
    PoseParameters;

  pelvisValues:
    PelvisArrayValues;

  onApplyPose: (
    patch:
      Partial<PoseParameters>,
  ) => void;

  onApplyPelvis: (
    patch:
      Partial<PelvisArrayValues>,
  ) => void;
}

export default function PoseArrayPanel({
  poseParameters,
  pelvisValues,
  onApplyPose,
  onApplyPelvis,
}: PoseArrayPanelProps) {
  const [
    inputText,
    setInputText,
  ] = useState("");

  const [
    message,
    setMessage,
  ] = useState("");

  const [
    messageType,
    setMessageType,
  ] = useState<
    "success" |
    "error" |
    "info"
  >("info");

  const currentArray =
    encodePoseArray(
      poseParameters,
      pelvisValues,
    );

  const currentText =
    formatPoseArray(
      currentArray,
    );

  useEffect(() => {
    if (!inputText) {
      setInputText(
        currentText,
      );
    }
  }, []);

  const loadCurrent = () => {
    setInputText(
      currentText,
    );

    setMessage(
      "現在姿勢を入力欄へ反映しました。",
    );

    setMessageType(
      "success",
    );
  };

  const copyCurrent =
    async () => {
      try {
        await navigator.clipboard
          .writeText(
            currentText,
          );

        setMessage(
          "現在姿勢の配列をコピーしました。",
        );

        setMessageType(
          "success",
        );
      } catch {
        setInputText(
          currentText,
        );

        setMessage(
          "自動コピーできませんでした。入力欄から手動でコピーしてください。",
        );

        setMessageType(
          "error",
        );
      }
    };

  const applyArray = () => {
    const result =
      decodePoseArray(
        inputText,
      );

    if (
      !result.success ||
      !result.decoded
    ) {
      setMessage(
        result.error ??
        "姿勢配列を適用できません。",
      );

      setMessageType(
        "error",
      );

      return;
    }

    /*
     * 検証完了後にだけ更新する。
     * 無効配列による部分適用を防ぐ。
     */
    onApplyPose(
      result.decoded
        .posePatch,
    );

    onApplyPelvis(
      result.decoded
        .pelvisPatch,
    );

    setMessage(
      "姿勢配列を適用しました。",
    );

    setMessageType(
      "success",
    );
  };

  const messageColor =
    messageType === "error"
      ? "#ff8a8a"
      : messageType ===
          "success"
        ? "#70e0a0"
        : "#ffd84d";

  return (
    <details
      style={{
        position: "fixed",
        left: 16,
        bottom: 16,
        zIndex: 1001,
        width:
          "min(520px, calc(100vw - 32px))",
        boxSizing: "border-box",
        border:
          "1px solid rgba(255,255,255,0.18)",
        borderRadius: 10,
        padding: 12,
        background:
          "rgba(18,23,30,0.95)",
        color: "#ffffff",
        boxShadow:
          "0 10px 28px rgba(0,0,0,0.38)",
        fontFamily:
          "system-ui, sans-serif",
      }}
    >
      <summary
        style={{
          cursor: "pointer",
          fontWeight: 700,
          userSelect: "none",
        }}
      >
        姿勢配列 v{
          POSE_ARRAY_VERSION
        }
      </summary>

      <div
        style={{
          marginTop: 12,
        }}
      >
        <p
          style={{
            margin:
              "0 0 9px",
            color:
              "rgba(255,255,255,0.68)",
            fontSize: 12,
            lineHeight: 1.45,
          }}
        >
          全{
            POSE_ARRAY_LENGTH
          }要素。
          関節角度、支持配置、
          骨盤位置・回転を含みます。
          身長・体重は含みません。
        </p>

        <textarea
          value={inputText}
          onChange={(event) => {
            setInputText(
              event.target.value,
            );

            setMessage("");
          }}
          spellCheck={false}
          aria-label="姿勢配列入力"
          rows={6}
          style={{
            width: "100%",
            boxSizing: "border-box",
            resize: "vertical",
            border:
              "1px solid rgba(255,255,255,0.2)",
            borderRadius: 8,
            padding: 10,
            background:
              "rgba(0,0,0,0.3)",
            color: "#ffffff",
            fontFamily:
              "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: 12,
            lineHeight: 1.45,
          }}
        />

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(3, minmax(0, 1fr))",
            gap: 8,
            marginTop: 9,
          }}
        >
          <button
            type="button"
            onClick={loadCurrent}
            style={{
              border:
                "1px solid rgba(255,255,255,0.2)",
              borderRadius: 7,
              padding: "8px 7px",
              background:
                "rgba(255,255,255,0.08)",
              color: "#ffffff",
              cursor: "pointer",
            }}
          >
            現在姿勢
          </button>

          <button
            type="button"
            onClick={copyCurrent}
            style={{
              border:
                "1px solid rgba(255,255,255,0.2)",
              borderRadius: 7,
              padding: "8px 7px",
              background:
                "rgba(54,198,176,0.17)",
              color: "#ffffff",
              cursor: "pointer",
            }}
          >
            コピー
          </button>

          <button
            type="button"
            onClick={applyArray}
            style={{
              border:
                "1px solid rgba(255,255,255,0.2)",
              borderRadius: 7,
              padding: "8px 7px",
              background:
                "rgba(255,140,0,0.2)",
              color: "#ffffff",
              cursor: "pointer",
              fontWeight: 700,
            }}
          >
            適用
          </button>
        </div>

        {message && (
          <p
            role="status"
            style={{
              margin:
                "9px 0 0",
              color:
                messageColor,
              fontSize: 12,
              lineHeight: 1.4,
            }}
          >
            {message}
          </p>
        )}

        <p
          style={{
            margin:
              "10px 0 0",
            color:
              "rgba(255,255,255,0.58)",
            fontSize: 11,
            lineHeight: 1.45,
          }}
        >
          入力形式は
          <code>
            [数値,数値,...]
          </code>
          または角括弧なしの
          カンマ区切りです。
          v1の順序は今後変更しません。
        </p>
      </div>
    </details>
  );
}

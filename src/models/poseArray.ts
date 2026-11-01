import type {
  PoseParameters,
  SupportMode,
} from "./poseParameters";

export const POSE_ARRAY_VERSION =
  1 as const;

/*
 * v1の順序は今後変更しない。
 *
 * 項目を追加する場合はv2を定義し、
 * v1の読み込み互換性を維持する。
 */
export const POSE_ARRAY_PARAMETER_ORDER = [
  "lowerSpineFlexion",
  "lowerSpineSideBend",
  "lowerSpineTwist",

  "upperSpineFlexion",
  "upperSpineSideBend",
  "upperSpineTwist",

  "neckFlexion",
  "neckSideBend",
  "neckTwist",

  "leftShoulderFlexion",
  "leftShoulderAbduction",
  "leftShoulderRotation",
  "leftElbowFlexion",
  "leftForearmRotation",
  "leftWristFlexion",
  "leftWristDeviation",

  "rightShoulderFlexion",
  "rightShoulderAbduction",
  "rightShoulderRotation",
  "rightElbowFlexion",
  "rightForearmRotation",
  "rightWristFlexion",
  "rightWristDeviation",

  "leftHipFlexion",
  "leftHipAbduction",
  "leftHipRotation",
  "leftKneeFlexion",
  "leftAnkleFlexion",
  "leftAnkleInversion",
  "leftFootRotation",

  "rightHipFlexion",
  "rightHipAbduction",
  "rightHipRotation",
  "rightKneeFlexion",
  "rightAnkleFlexion",
  "rightAnkleInversion",
  "rightFootRotation",

  "supportFootX",
  "supportFootZ",
  "supportFootYaw",

  "secondarySupportFootX",
  "secondarySupportFootZ",
  "secondarySupportFootYaw",
] as const;

export type PoseArrayParameterKey =
  typeof POSE_ARRAY_PARAMETER_ORDER[
    number
  ];

export interface PelvisArrayValues {
  pelvisHeightOffset: number;
  pelvisLateralOffset: number;
  pelvisForwardOffset: number;

  pelvisForwardTilt: number;
  pelvisSideTilt: number;
  pelvisTwist: number;

  lowerSpineSideBend: number;
  upperSpineSideBend: number;
}

/*
 * 配列末尾:
 *
 * 関節・支持数値
 * 骨盤8値
 * 支持モードコード
 */
export const PELVIS_ARRAY_ORDER = [
  "pelvisHeightOffset",
  "pelvisLateralOffset",
  "pelvisForwardOffset",
  "pelvisForwardTilt",
  "pelvisSideTilt",
  "pelvisTwist",
  "lowerSpineSideBend",
  "upperSpineSideBend",
] as const;

export const POSE_ARRAY_LENGTH =
  POSE_ARRAY_PARAMETER_ORDER.length +
  PELVIS_ARRAY_ORDER.length +
  1;

const SUPPORT_MODE_TO_CODE:
  Record<SupportMode, number> = {
    none: 0,
    left: 1,
    right: 2,
    bothLeftPriority: 3,
    bothRightPriority: 4,
  };

const CODE_TO_SUPPORT_MODE:
  Record<number, SupportMode> = {
    0: "none",
    1: "left",
    2: "right",
    3: "bothLeftPriority",
    4: "bothRightPriority",
  };

export interface DecodedPoseArray {
  posePatch:
    Partial<PoseParameters>;

  pelvisPatch:
    Partial<PelvisArrayValues>;
}

export interface PoseArrayParseResult {
  success: boolean;
  values?: number[];
  decoded?: DecodedPoseArray;
  error?: string;
}

function finiteNumber(
  value: unknown,
): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value)
  );
}

export function encodePoseArray(
  poseParameters:
    PoseParameters,

  pelvisValues:
    PelvisArrayValues,
): number[] {
  const poseValues =
    POSE_ARRAY_PARAMETER_ORDER.map(
      (key) => {
        const value =
          poseParameters[key];

        return typeof value ===
            "number" &&
          Number.isFinite(value)
          ? value
          : 0;
      },
    );

  const pelvisArray =
    PELVIS_ARRAY_ORDER.map(
      (key) => {
        const value =
          pelvisValues[key];

        return Number.isFinite(value)
          ? value
          : 0;
      },
    );

  const supportCode =
    SUPPORT_MODE_TO_CODE[
      poseParameters.supportMode
    ];

  return [
    ...poseValues,
    ...pelvisArray,
    supportCode,
  ];
}

function parseArrayText(
  text: string,
): unknown {
  const trimmed =
    text.trim();

  if (!trimmed) {
    throw new Error(
      "姿勢配列が空です。",
    );
  }

  /*
   * JSON配列と、角括弧なしの
   * カンマ区切りの両方を許可する。
   */
  const normalized =
    trimmed.startsWith("[")
      ? trimmed
      : `[${trimmed}]`;

  return JSON.parse(
    normalized,
  );
}

export function decodePoseArray(
  inputText: string,
): PoseArrayParseResult {
  let parsed: unknown;

  try {
    parsed =
      parseArrayText(
        inputText,
      );
  } catch {
    return {
      success: false,
      error:
        "数値をカンマ区切りで入力してください。",
    };
  }

  if (!Array.isArray(parsed)) {
    return {
      success: false,
      error:
        "入力は数値配列である必要があります。",
    };
  }

  if (
    parsed.length !==
    POSE_ARRAY_LENGTH
  ) {
    return {
      success: false,
      error:
        `v1は${POSE_ARRAY_LENGTH}要素です。` +
        `入力は${parsed.length}要素です。`,
    };
  }

  if (
    !parsed.every(
      finiteNumber,
    )
  ) {
    return {
      success: false,
      error:
        "全要素を有限の数値にしてください。",
    };
  }

  const values =
    parsed as number[];

  const supportCode =
    values[
      values.length - 1
    ];

  if (
    !Number.isInteger(
      supportCode,
    ) ||
    !(
      supportCode in
      CODE_TO_SUPPORT_MODE
    )
  ) {
    return {
      success: false,
      error:
        "支持モードは0〜4の整数で指定してください。",
    };
  }

  const posePatch:
    Partial<PoseParameters> = {};

  POSE_ARRAY_PARAMETER_ORDER.forEach(
    (
      key,
      index,
    ) => {
      (
        posePatch as Record<
          string,
          number
        >
      )[key] =
        values[index];
    },
  );

  posePatch.supportMode =
    CODE_TO_SUPPORT_MODE[
      supportCode
    ];

  const pelvisStart =
    POSE_ARRAY_PARAMETER_ORDER.length;

  const pelvisPatch:
    Partial<PelvisArrayValues> = {};

  PELVIS_ARRAY_ORDER.forEach(
    (
      key,
      index,
    ) => {
      pelvisPatch[key] =
        values[
          pelvisStart +
          index
        ];
    },
  );

  return {
    success: true,
    values,
    decoded: {
      posePatch,
      pelvisPatch,
    },
  };
}

export function formatPoseArray(
  values: number[],
): string {
  return JSON.stringify(
    values.map(
      (value) =>
        Number(
          value.toFixed(6),
        ),
    ),
  );
}

export type RotationAxis = "x" | "y" | "z";

export interface AxisLimit {
  minDeg: number;
  maxDeg: number;
}

export interface JointLimits {
  x: AxisLimit;
  y: AxisLimit;
  z: AxisLimit;
}

export type JointType =
  | "spine"
  | "shoulder"
  | "elbow"
  | "wrist"
  | "hip"
  | "knee"
  | "ankle"
  | "handTarget";

export interface JointDefinition {
  id: string;
  label: string;
  type: JointType;
  limits: JointLimits;
}

/*
 * v1で使用する暫定可動域。
 *
 * x:
 *   主に屈曲・伸展
 *
 * y:
 *   主に内旋・外旋
 *
 * z:
 *   主に外転・内転または側屈
 *
 * 数値は右手系のローカル座標における角度制限。
 * 実際の解剖学的角度との対応は、IK実装時に
 * 各関節のローカル軸方向を確認して調整する。
 */

const lockedAxis = (): AxisLimit => ({
  minDeg: 0,
  maxDeg: 0,
});

const createShoulderLimits = (): JointLimits => ({
  x: {
    minDeg: -60,
    maxDeg: 170,
  },
  y: {
    minDeg: -80,
    maxDeg: 80,
  },
  z: {
    minDeg: -30,
    maxDeg: 170,
  },
});

const createElbowLimits = (): JointLimits => ({
  x: {
    minDeg: 0,
    maxDeg: 145,
  },
  y: {
    minDeg: -80,
    maxDeg: 80,
  },
  z: {
    minDeg: -5,
    maxDeg: 5,
  },
});

const createWristLimits = (): JointLimits => ({
  x: {
    minDeg: -70,
    maxDeg: 80,
  },
  y: {
    minDeg: -20,
    maxDeg: 20,
  },
  z: {
    minDeg: -30,
    maxDeg: 20,
  },
});

const createSpineLimits = (): JointLimits => ({
  x: {
    minDeg: -25,
    maxDeg: 35,
  },
  y: {
    minDeg: -30,
    maxDeg: 30,
  },
  z: {
    minDeg: -25,
    maxDeg: 25,
  },
});

const createHipLimits = (): JointLimits => ({
  x: {
    minDeg: -30,
    maxDeg: 120,
  },
  y: {
    minDeg: -45,
    maxDeg: 45,
  },
  z: {
    minDeg: -30,
    maxDeg: 45,
  },
});

const createKneeLimits = (): JointLimits => ({
  x: {
    minDeg: 0,
    maxDeg: 145,
  },
  y: {
    minDeg: -10,
    maxDeg: 10,
  },
  z: {
    minDeg: -5,
    maxDeg: 5,
  },
});

const createAnkleLimits = (): JointLimits => ({
  x: {
    minDeg: -50,
    maxDeg: 25,
  },
  y: {
    minDeg: -20,
    maxDeg: 20,
  },
  z: {
    minDeg: -30,
    maxDeg: 20,
  },
});

const createHandTargetLimits = (): JointLimits => ({
  x: lockedAxis(),
  y: lockedAxis(),
  z: lockedAxis(),
});

export const JOINT_DEFINITIONS: Record<
  string,
  JointDefinition
> = {
  lowerSpine: {
    id: "lowerSpine",
    label: "腰椎",
    type: "spine",
    limits: createSpineLimits(),
  },

  upperSpine: {
    id: "upperSpine",
    label: "胸椎",
    type: "spine",
    limits: createSpineLimits(),
  },

  leftShoulder: {
    id: "leftShoulder",
    label: "左肩",
    type: "shoulder",
    limits: createShoulderLimits(),
  },

  rightShoulder: {
    id: "rightShoulder",
    label: "右肩",
    type: "shoulder",
    limits: createShoulderLimits(),
  },

  leftElbow: {
    id: "leftElbow",
    label: "左肘",
    type: "elbow",
    limits: createElbowLimits(),
  },

  rightElbow: {
    id: "rightElbow",
    label: "右肘",
    type: "elbow",
    limits: createElbowLimits(),
  },

  leftWrist: {
    id: "leftWrist",
    label: "左手首",
    type: "wrist",
    limits: createWristLimits(),
  },

  rightWrist: {
    id: "rightWrist",
    label: "右手首",
    type: "wrist",
    limits: createWristLimits(),
  },

  leftHand: {
    id: "leftHand",
    label: "左手操作点",
    type: "handTarget",
    limits: createHandTargetLimits(),
  },

  rightHand: {
    id: "rightHand",
    label: "右手操作点",
    type: "handTarget",
    limits: createHandTargetLimits(),
  },

  leftHip: {
    id: "leftHip",
    label: "左股関節",
    type: "hip",
    limits: createHipLimits(),
  },

  rightHip: {
    id: "rightHip",
    label: "右股関節",
    type: "hip",
    limits: createHipLimits(),
  },

  leftKnee: {
    id: "leftKnee",
    label: "左膝",
    type: "knee",
    limits: createKneeLimits(),
  },

  rightKnee: {
    id: "rightKnee",
    label: "右膝",
    type: "knee",
    limits: createKneeLimits(),
  },

  leftAnkle: {
    id: "leftAnkle",
    label: "左足首",
    type: "ankle",
    limits: createAnkleLimits(),
  },

  rightAnkle: {
    id: "rightAnkle",
    label: "右足首",
    type: "ankle",
    limits: createAnkleLimits(),
  },
};

export function getJointDefinition(
  jointId: string,
): JointDefinition | null {
  return JOINT_DEFINITIONS[jointId] ?? null;
}

export function clampJointAngle(
  jointId: string,
  axis: RotationAxis,
  angleDeg: number,
): number {
  const definition = getJointDefinition(jointId);

  if (!definition) {
    return angleDeg;
  }

  const limit = definition.limits[axis];

  return Math.min(
    Math.max(angleDeg, limit.minDeg),
    limit.maxDeg,
  );
}

export function isAngleWithinLimit(
  jointId: string,
  axis: RotationAxis,
  angleDeg: number,
): boolean {
  const definition = getJointDefinition(jointId);

  if (!definition) {
    return true;
  }

  const limit = definition.limits[axis];

  return (
    angleDeg >= limit.minDeg &&
    angleDeg <= limit.maxDeg
  );
}

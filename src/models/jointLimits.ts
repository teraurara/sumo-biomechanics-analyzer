export type RotationAxis =
  | "x"
  | "y"
  | "z";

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
  | "hand";

export interface JointDefinition {
  id: string;
  label: string;
  type: JointType;
  limits: JointLimits;
  primaryAxis: RotationAxis;
  asymmetric: boolean;
}

const createUnlimitedLimits = (): JointLimits => ({
  x: {
    minDeg: 0,
    maxDeg: 360,
  },

  y: {
    minDeg: 0,
    maxDeg: 360,
  },

  z: {
    minDeg: 0,
    maxDeg: 360,
  },
});

const createShoulderLimits = (): JointLimits => createUnlimitedLimits();

const createElbowLimits = (): JointLimits => createUnlimitedLimits();

const createWristLimits = (): JointLimits => createUnlimitedLimits();

const createSpineLimits = (): JointLimits => createUnlimitedLimits();

const createHipLimits = (): JointLimits => createUnlimitedLimits();

const createKneeLimits = (): JointLimits => createUnlimitedLimits();

const createAnkleLimits = (): JointLimits => createUnlimitedLimits();

const createHandLimits = (): JointLimits => createUnlimitedLimits();

export const JOINT_DEFINITIONS: Record<
  string,
  JointDefinition
> = {
  lowerSpine: {
    id: "lowerSpine",
    label: "体幹基部（腰仙関節）",
    type: "spine",
    limits: createSpineLimits(),
    primaryAxis: "x",
    asymmetric: true,
  },

  upperSpine: {
    id: "upperSpine",
    label: "上部体幹（胸椎）",
    type: "spine",
    limits: createSpineLimits(),
    primaryAxis: "x",
    asymmetric: true,
  },

  leftShoulder: {
    id: "leftShoulder",
    label: "左肩",
    type: "shoulder",
    limits: createShoulderLimits(),
    primaryAxis: "z",
    asymmetric: true,
  },

  rightShoulder: {
    id: "rightShoulder",
    label: "右肩",
    type: "shoulder",
    limits: createShoulderLimits(),
    primaryAxis: "z",
    asymmetric: true,
  },

  leftElbow: {
    id: "leftElbow",
    label: "左肘",
    type: "elbow",
    limits: createElbowLimits(),
    primaryAxis: "x",
    asymmetric: true,
  },

  rightElbow: {
    id: "rightElbow",
    label: "右肘",
    type: "elbow",
    limits: createElbowLimits(),
    primaryAxis: "x",
    asymmetric: true,
  },

  leftWrist: {
    id: "leftWrist",
    label: "左手首",
    type: "wrist",
    limits: createWristLimits(),
    primaryAxis: "x",
    asymmetric: true,
  },

  rightWrist: {
    id: "rightWrist",
    label: "右手首",
    type: "wrist",
    limits: createWristLimits(),
    primaryAxis: "x",
    asymmetric: true,
  },

  leftHand: {
    id: "leftHand",
    label: "左手",
    type: "hand",
    limits: createHandLimits(),
    primaryAxis: "x",
    asymmetric: false,
  },

  rightHand: {
    id: "rightHand",
    label: "右手",
    type: "hand",
    limits: createHandLimits(),
    primaryAxis: "x",
    asymmetric: false,
  },

  leftHip: {
    id: "leftHip",
    label: "左股関節",
    type: "hip",
    limits: createHipLimits(),
    primaryAxis: "x",
    asymmetric: true,
  },

  rightHip: {
    id: "rightHip",
    label: "右股関節",
    type: "hip",
    limits: createHipLimits(),
    primaryAxis: "x",
    asymmetric: true,
  },

  leftKnee: {
    id: "leftKnee",
    label: "左膝",
    type: "knee",
    limits: createKneeLimits(),
    primaryAxis: "x",
    asymmetric: true,
  },

  rightKnee: {
    id: "rightKnee",
    label: "右膝",
    type: "knee",
    limits: createKneeLimits(),
    primaryAxis: "x",
    asymmetric: true,
  },

  leftAnkle: {
    id: "leftAnkle",
    label: "左足首",
    type: "ankle",
    limits: createAnkleLimits(),
    primaryAxis: "x",
    asymmetric: true,
  },

  rightAnkle: {
    id: "rightAnkle",
    label: "右足首",
    type: "ankle",
    limits: createAnkleLimits(),
    primaryAxis: "x",
    asymmetric: true,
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
  const definition =
    getJointDefinition(jointId);

  if (!definition) {
    return angleDeg;
  }

  const limit =
    definition.limits[axis];

  const isFullRotation =
    limit.minDeg === 0 &&
    limit.maxDeg === 360;

  if (isFullRotation) {
    return (
      (
        angleDeg % 360
      ) + 360
    ) % 360;
  }

  return Math.min(
    Math.max(
      angleDeg,
      limit.minDeg,
    ),
    limit.maxDeg,
  );
}

export function isAtJointLimit(
  jointId: string,
  axis: RotationAxis,
  angleDeg: number,
  tolerance = 0.5,
): boolean {
  const definition =
    getJointDefinition(jointId);

  if (!definition) {
    return false;
  }

  const limit =
    definition.limits[axis];

  const isFullRotation =
    limit.minDeg === 0 &&
    limit.maxDeg === 360;

  if (isFullRotation) {
    return false;
  }

  return (
    Math.abs(
      angleDeg - limit.minDeg,
    ) <= tolerance ||
    Math.abs(
      angleDeg - limit.maxDeg,
    ) <= tolerance
  );
}

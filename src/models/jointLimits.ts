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

const lockedAxis = (): AxisLimit => ({
  minDeg: 0,
  maxDeg: 0,
});

const createShoulderLimits = (): JointLimits => ({
  x: {
    minDeg: -100,
    maxDeg: -10,
  },

  y: {
    minDeg: -180,
    maxDeg: 30,
  },

  z: {
    minDeg: -100,
    maxDeg: 45,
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

  z: lockedAxis(),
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

  z: lockedAxis(),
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

const createHandLimits = (): JointLimits => ({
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
    primaryAxis: "x",
    asymmetric: true,
  },

  upperSpine: {
    id: "upperSpine",
    label: "胸椎",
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

  return (
    Math.abs(
      angleDeg - limit.minDeg,
    ) <= tolerance ||
    Math.abs(
      angleDeg - limit.maxDeg,
    ) <= tolerance
  );
}

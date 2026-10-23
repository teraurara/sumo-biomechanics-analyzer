export type Point3D = [
  number,
  number,
  number,
];

export interface ArmPose {
  wristTarget: Point3D;
  wristRotation: Point3D;
}

export interface LegPose {
  footTarget: Point3D;
  footRotation: Point3D;
  grounded: boolean;
}

export interface SpinePose {
  lowerRotation: Point3D;
  upperRotation: Point3D;
}

export interface WrestlerPose {
  pelvisPosition: Point3D;
  pelvisRotation: Point3D;

  spine: SpinePose;

  leftArm: ArmPose;
  rightArm: ArmPose;

  leftLeg: LegPose;
  rightLeg: LegPose;
}

export interface CreateDefaultPoseOptions {
  leftWristTarget: Point3D;
  rightWristTarget: Point3D;
  leftFootTarget: Point3D;
  rightFootTarget: Point3D;
}

export function createDefaultWrestlerPose(
  options: CreateDefaultPoseOptions,
): WrestlerPose {
  return {
    pelvisPosition: [0, 0, 0],
    pelvisRotation: [0, 0, 0],

    spine: {
      lowerRotation: [0, 0, 0],
      upperRotation: [0, 0, 0],
    },

    leftArm: {
      wristTarget: [
        ...options.leftWristTarget,
      ],
      wristRotation: [0, 0, 0],
    },

    rightArm: {
      wristTarget: [
        ...options.rightWristTarget,
      ],
      wristRotation: [0, 0, 0],
    },

    leftLeg: {
      footTarget: [
        ...options.leftFootTarget,
      ],
      footRotation: [0, 0, 0],
      grounded: true,
    },

    rightLeg: {
      footTarget: [
        ...options.rightFootTarget,
      ],
      footRotation: [0, 0, 0],
      grounded: true,
    },
  };
}

export function copyPoint(
  point: Point3D,
): Point3D {
  return [
    point[0],
    point[1],
    point[2],
  ];
}

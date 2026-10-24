export type Point3D = [
  number,
  number,
  number,
];

export type Rotation3D = [
  number,
  number,
  number,
];

export interface ArmPose {
  shoulderRotation: Rotation3D;
  elbowRotation: Rotation3D;
  wristRotation: Rotation3D;
}

export interface LegPose {
  hipRotation: Rotation3D;
  kneeRotation: Rotation3D;
  ankleRotation: Rotation3D;
  footTarget: Point3D;
  footRotation: Rotation3D;
  grounded: boolean;
}

export interface SpinePose {
  lowerRotation: Rotation3D;
  upperRotation: Rotation3D;
  neckRotation: Rotation3D;
}

export interface WrestlerPose {
  pelvisPosition: Point3D;
  pelvisRotation: Rotation3D;

  spine: SpinePose;

  leftArm: ArmPose;
  rightArm: ArmPose;

  leftLeg: LegPose;
  rightLeg: LegPose;
}

export interface CreateDefaultPoseOptions {
  leftFootTarget: Point3D;
  rightFootTarget: Point3D;
}

export function createDefaultArmPose(): ArmPose {
  return {
    shoulderRotation: [
      350,
      0,
      0,
    ],

    elbowRotation: [
      15,
      0,
      0,
    ],

    wristRotation: [
      0,
      0,
      0,
    ],
  };
}

export function createDefaultWrestlerPose(
  options: CreateDefaultPoseOptions,
): WrestlerPose {
  return {
    pelvisPosition: [
      0,
      0,
      0,
    ],

    pelvisRotation: [
      0,
      0,
      0,
    ],

    spine: {
      lowerRotation: [
        0,
        0,
        0,
      ],

      upperRotation: [
        0,
        0,
        0,
      ],

      neckRotation: [
        0,
        0,
        0,
      ],
    },

    leftArm: createDefaultArmPose(),

    rightArm: createDefaultArmPose(),

    leftLeg: {
      hipRotation: [
        0,
        0,
        0,
      ],

      kneeRotation: [
        0,
        0,
        0,
      ],

      ankleRotation: [
        0,
        0,
        0,
      ],

      footTarget: [
        ...options.leftFootTarget,
      ],

      footRotation: [
        0,
        0,
        0,
      ],

      grounded: true,
    },

    rightLeg: {
      hipRotation: [
        0,
        0,
        0,
      ],

      kneeRotation: [
        0,
        0,
        0,
      ],

      ankleRotation: [
        0,
        0,
        0,
      ],

      footTarget: [
        ...options.rightFootTarget,
      ],

      footRotation: [
        0,
        0,
        0,
      ],

      grounded: true,
    },
  };
}

export function degreesToRadians(
  rotation: Rotation3D,
): Rotation3D {
  const factor = Math.PI / 180;

  return [
    rotation[0] * factor,
    rotation[1] * factor,
    rotation[2] * factor,
  ];
}

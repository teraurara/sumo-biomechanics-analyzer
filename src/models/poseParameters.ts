import type {
  WrestlerPose,
} from "./wrestlerPose";

export type SupportMode =
  | "none"
  | "left"
  | "right"
  | "bothLeftPriority"
  | "bothRightPriority";

export interface PoseParameters {
  lowerSpineFlexion: number;
  lowerSpineSideBend: number;
  lowerSpineTwist: number;

  upperSpineFlexion: number;
  upperSpineSideBend: number;
  upperSpineTwist: number;

  neckFlexion: number;
  neckSideBend: number;
  neckTwist: number;

  leftShoulderFlexion: number;
  leftShoulderAbduction: number;
  leftShoulderRotation: number;
  leftElbowFlexion: number;
  leftForearmRotation: number;
  leftWristFlexion: number;
  leftWristDeviation: number;

  rightShoulderFlexion: number;
  rightShoulderAbduction: number;
  rightShoulderRotation: number;
  rightElbowFlexion: number;
  rightForearmRotation: number;
  rightWristFlexion: number;
  rightWristDeviation: number;

  leftHipFlexion: number;
  leftHipAbduction: number;
  leftHipRotation: number;
  leftKneeFlexion: number;
  leftAnkleFlexion: number;
  leftAnkleInversion: number;
  leftFootRotation: number;

  rightHipFlexion: number;
  rightHipAbduction: number;
  rightHipRotation: number;
  rightKneeFlexion: number;
  rightAnkleFlexion: number;
  rightAnkleInversion: number;
  rightFootRotation: number;

  supportMode: SupportMode;
  supportFootX: number;
  supportFootZ: number;
  supportFootYaw: number;

  secondarySupportFootX: number;
  secondarySupportFootZ: number;
  secondarySupportFootYaw: number;
}

export const DEFAULT_POSE_PARAMETERS:
  PoseParameters = {
    lowerSpineFlexion: 0,
    lowerSpineSideBend: 0,
    lowerSpineTwist: 0,

    upperSpineFlexion: 0,
    upperSpineSideBend: 0,
    upperSpineTwist: 0,

    neckFlexion: 0,
    neckSideBend: 0,
    neckTwist: 0,

    leftShoulderFlexion: 10,
    leftShoulderAbduction: 0,
    leftShoulderRotation: 0,
    leftElbowFlexion: 15,
    leftForearmRotation: 0,
    leftWristFlexion: 0,
    leftWristDeviation: 0,

    rightShoulderFlexion: 10,
    rightShoulderAbduction: 0,
    rightShoulderRotation: 0,
    rightElbowFlexion: 15,
    rightForearmRotation: 0,
    rightWristFlexion: 0,
    rightWristDeviation: 0,

    leftHipFlexion: 0,
    leftHipAbduction: 0,
    leftHipRotation: 0,
    leftKneeFlexion: 0,
    leftAnkleFlexion: 0,
    leftAnkleInversion: 0,
    leftFootRotation: 0,

    rightHipFlexion: 0,
    rightHipAbduction: 0,
    rightHipRotation: 0,
    rightKneeFlexion: 0,
    rightAnkleFlexion: 0,
    rightAnkleInversion: 0,
    rightFootRotation: 0,

    supportMode: "left",
    supportFootX: 0,
    supportFootZ: 0,
    supportFootYaw: 0,

    secondarySupportFootX: 0.65,
    secondarySupportFootZ: 0,
    secondarySupportFootYaw: 0,
  };

export function createPoseFromParameters(
  parameters: PoseParameters,
  basePose: WrestlerPose,
): WrestlerPose {
  return {
    ...basePose,

    spine: {
      lowerRotation: [
        parameters.lowerSpineFlexion,
        parameters.lowerSpineTwist,
        parameters.lowerSpineSideBend,
      ],

      upperRotation: [
        parameters.upperSpineFlexion,
        parameters.upperSpineTwist,
        parameters.upperSpineSideBend,
      ],

      neckRotation: [
        parameters.neckFlexion,
        parameters.neckTwist,
        parameters.neckSideBend,
      ],
    },

    leftArm: {
      shoulderRotation: [
        -parameters.leftShoulderFlexion,
        parameters.leftShoulderRotation,
        parameters.leftShoulderAbduction,
      ],

      elbowRotation: [
        -parameters.leftElbowFlexion,
        parameters.leftForearmRotation,
        0,
      ],

      wristRotation: [
        parameters.leftWristFlexion,
        0,
        parameters.leftWristDeviation,
      ],
    },

    rightArm: {
      shoulderRotation: [
        -parameters.rightShoulderFlexion,
        parameters.rightShoulderRotation,
        -parameters.rightShoulderAbduction,
      ],

      elbowRotation: [
        -parameters.rightElbowFlexion,
        -parameters.rightForearmRotation,
        0,
      ],

      wristRotation: [
        parameters.rightWristFlexion,
        0,
        -parameters.rightWristDeviation,
      ],
    },

    leftLeg: {
      ...basePose.leftLeg,

      hipRotation: [
        parameters.leftHipFlexion,
        parameters.leftHipRotation,
        parameters.leftHipAbduction,
      ],

      kneeRotation: [
        parameters.leftKneeFlexion,
        0,
        0,
      ],

      ankleRotation: [
        parameters.leftAnkleFlexion,
        parameters.leftFootRotation,
        parameters.leftAnkleInversion,
      ],

      footRotation: [
        0,
        parameters.leftFootRotation,
        0,
      ],
    },

    rightLeg: {
      ...basePose.rightLeg,

      hipRotation: [
        parameters.rightHipFlexion,
        -parameters.rightHipRotation,
        -parameters.rightHipAbduction,
      ],

      kneeRotation: [
        parameters.rightKneeFlexion,
        0,
        0,
      ],

      ankleRotation: [
        parameters.rightAnkleFlexion,
        -parameters.rightFootRotation,
        -parameters.rightAnkleInversion,
      ],

      footRotation: [
        0,
        -parameters.rightFootRotation,
        0,
      ],
    },
  };
}

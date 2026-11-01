import * as THREE from "three";

import type {
  BodyDimensions,
  BodyMassDistribution,
} from "../models/bodyModel";

import type {
  Point3D,
  Rotation3D,
  WrestlerPose,
} from "../models/wrestlerPose";

export interface SegmentCenter {
  name: string;
  mass: number;
  position: Point3D;
}

export interface BodyKinematics {
  segmentCenters: SegmentCenter[];
  totalMass: number;
  centerOfMass: Point3D;

  orientations: {
    leftFootYawDeg: number;
    rightFootYawDeg: number;
  };

  soleVertices: {
    left: Point3D[];
    right: Point3D[];
  };

  joints: {
    pelvis: Point3D;
    lowerSpine: Point3D;
    upperSpine: Point3D;
    neck: Point3D;
    head: Point3D;

    leftShoulder: Point3D;
    leftElbow: Point3D;
    leftWrist: Point3D;
    leftHand: Point3D;

    rightShoulder: Point3D;
    rightElbow: Point3D;
    rightWrist: Point3D;
    rightHand: Point3D;

    leftHip: Point3D;
    leftKnee: Point3D;
    leftAnkle: Point3D;
    leftFoot: Point3D;

    rightHip: Point3D;
    rightKnee: Point3D;
    rightAnkle: Point3D;
    rightFoot: Point3D;
  };
}

interface BodyKinematicsInput {
  dimensions: BodyDimensions;
  masses: BodyMassDistribution;
  pose: WrestlerPose;

  pelvisPosition: Point3D;
  pelvisRotation: Rotation3D;

  footHeight: number;
  shoulderHalfWidth: number;
  hipHalfWidth: number;
}

function toPoint3D(
  value: THREE.Vector3,
): Point3D {
  return [
    value.x,
    value.y,
    value.z,
  ];
}

function rotationQuaternion(
  rotation: Rotation3D,
): THREE.Quaternion {
  return new THREE.Quaternion()
    .setFromEuler(
      new THREE.Euler(
        THREE.MathUtils.degToRad(
          rotation[0],
        ),
        THREE.MathUtils.degToRad(
          rotation[1],
        ),
        THREE.MathUtils.degToRad(
          rotation[2],
        ),
        "XYZ",
      ),
    );
}

function translatedPoint(
  origin: THREE.Vector3,
  direction: THREE.Vector3,
  distance: number,
  rotation: THREE.Quaternion,
): THREE.Vector3 {
  return origin
    .clone()
    .add(
      direction
        .clone()
        .multiplyScalar(distance)
        .applyQuaternion(rotation),
    );
}

function pointOnSegment(
  start: THREE.Vector3,
  end: THREE.Vector3,
  ratio: number,
): THREE.Vector3 {
  return start
    .clone()
    .lerp(end, ratio);
}

function calculateArm(
  shoulder: THREE.Vector3,
  parentRotation: THREE.Quaternion,
  shoulderRotation: Rotation3D,
  elbowRotation: Rotation3D,
  wristRotation: Rotation3D,
  dimensions: BodyDimensions,
) {
  const shoulderQuaternion =
    parentRotation
      .clone()
      .multiply(
        rotationQuaternion(
          shoulderRotation,
        ),
      );

  const elbow =
    translatedPoint(
      shoulder,
      new THREE.Vector3(
        0,
        -1,
        0,
      ),
      dimensions.upperArmLength,
      shoulderQuaternion,
    );

  const elbowQuaternion =
    shoulderQuaternion
      .clone()
      .multiply(
        rotationQuaternion(
          elbowRotation,
        ),
      );

  const wrist =
    translatedPoint(
      elbow,
      new THREE.Vector3(
        0,
        -1,
        0,
      ),
      dimensions.forearmLength,
      elbowQuaternion,
    );

  const wristQuaternion =
    elbowQuaternion
      .clone()
      .multiply(
        rotationQuaternion(
          wristRotation,
        ),
      );

  const hand =
    translatedPoint(
      wrist,
      new THREE.Vector3(
        0,
        -1,
        0,
      ),
      dimensions.handLength,
      wristQuaternion,
    );

  return {
    elbow,
    wrist,
    hand,

    upperArmCenter:
      pointOnSegment(
        shoulder,
        elbow,
        0.436,
      ),

    forearmHandCenter:
      pointOnSegment(
        elbow,
        hand,
        0.46,
      ),
  };
}

function calculateLeg(
  hip: THREE.Vector3,
  parentRotation: THREE.Quaternion,
  hipRotation: Rotation3D,
  kneeRotation: Rotation3D,
  ankleRotation: Rotation3D,
  dimensions: BodyDimensions,
  footHeight: number,
) {
  const hipQuaternion =
    parentRotation
      .clone()
      .multiply(
        rotationQuaternion(
          hipRotation,
        ),
      );

  const knee =
    translatedPoint(
      hip,
      new THREE.Vector3(
        0,
        -1,
        0,
      ),
      dimensions.thighLength,
      hipQuaternion,
    );

  const kneeQuaternion =
    hipQuaternion
      .clone()
      .multiply(
        rotationQuaternion(
          kneeRotation,
        ),
      );

  const ankle =
    translatedPoint(
      knee,
      new THREE.Vector3(
        0,
        -1,
        0,
      ),
      dimensions.lowerLegLength,
      kneeQuaternion,
    );

  const ankleQuaternion =
    kneeQuaternion
      .clone()
      .multiply(
        rotationQuaternion(
          ankleRotation,
        ),
      );

  const foot =
    ankle
      .clone()
      .add(
        new THREE.Vector3(
          0,
          -footHeight / 2,
          dimensions.footLength * 0.38,
        ).applyQuaternion(
          ankleQuaternion,
        ),
      );

  /*
   * ArticulatedLegのboxGeometry下面4頂点。
   * footはbox中心なので、下面はローカルY=-footHeight/2。
   */
  const soleVertices =
    [
      new THREE.Vector3(
        -dimensions.footWidth / 2,
        -footHeight / 2,
        -dimensions.footLength / 2,
      ),

      new THREE.Vector3(
        dimensions.footWidth / 2,
        -footHeight / 2,
        -dimensions.footLength / 2,
      ),

      new THREE.Vector3(
        dimensions.footWidth / 2,
        -footHeight / 2,
        dimensions.footLength / 2,
      ),

      new THREE.Vector3(
        -dimensions.footWidth / 2,
        -footHeight / 2,
        dimensions.footLength / 2,
      ),
    ].map(
      (vertex) =>
        foot
          .clone()
          .add(
            vertex.applyQuaternion(
              ankleQuaternion,
            ),
          ),
    );

  return {
    knee,
    ankle,
    foot,
    footQuaternion:
      ankleQuaternion.clone(),
    soleVertices,

    thighCenter:
      pointOnSegment(
        hip,
        knee,
        0.433,
      ),

    lowerLegFootCenter:
      pointOnSegment(
        knee,
        foot,
        0.49,
      ),
  };
}

export function calculateBodyKinematics({
  dimensions,
  masses,
  pose,
  pelvisPosition,
  pelvisRotation,
  footHeight,
  shoulderHalfWidth,
  hipHalfWidth,
}: BodyKinematicsInput): BodyKinematics {
  const pelvis =
    new THREE.Vector3(
      ...pelvisPosition,
    );

  const pelvisQuaternion =
    rotationQuaternion(
      pelvisRotation,
    );

  const lowerSpineLength =
    dimensions.torsoLength * 0.38;

  const upperSpineLength =
    dimensions.torsoLength * 0.44;

  const upperChestLength =
    dimensions.torsoLength * 0.18;

  const lowerSpineQuaternion =
    pelvisQuaternion
      .clone()
      .multiply(
        rotationQuaternion(
          pose.spine.lowerRotation,
        ),
      );

  const lowerSpine =
    translatedPoint(
      pelvis,
      new THREE.Vector3(
        0,
        1,
        0,
      ),
      lowerSpineLength,
      lowerSpineQuaternion,
    );

  const upperSpineQuaternion =
    lowerSpineQuaternion
      .clone()
      .multiply(
        rotationQuaternion(
          pose.spine.upperRotation,
        ),
      );

  const upperSpine =
    translatedPoint(
      lowerSpine,
      new THREE.Vector3(
        0,
        1,
        0,
      ),
      upperSpineLength,
      upperSpineQuaternion,
    );

  const neckBase =
    translatedPoint(
      upperSpine,
      new THREE.Vector3(
        0,
        1,
        0,
      ),
      upperChestLength,
      upperSpineQuaternion,
    );

  const neckQuaternion =
    upperSpineQuaternion
      .clone()
      .multiply(
        rotationQuaternion(
          pose.spine.neckRotation,
        ),
      );

  const head =
    translatedPoint(
      neckBase,
      new THREE.Vector3(
        0,
        1,
        0,
      ),
      dimensions.neckLength +
        dimensions.headRadius,
      neckQuaternion,
    );

  /*
   * 力士本人の左側をローカル+X、
   * 右側をローカル-Xとして扱う。
   */
  const leftShoulder =
    upperSpine
      .clone()
      .add(
        new THREE.Vector3(
          shoulderHalfWidth,
          0,
          0,
        ).applyQuaternion(
          upperSpineQuaternion,
        ),
      );

  const rightShoulder =
    upperSpine
      .clone()
      .add(
        new THREE.Vector3(
          -shoulderHalfWidth,
          0,
          0,
        ).applyQuaternion(
          upperSpineQuaternion,
        ),
      );

  const leftArm =
    calculateArm(
      leftShoulder,
      upperSpineQuaternion,
      pose.leftArm.shoulderRotation,
      pose.leftArm.elbowRotation,
      pose.leftArm.wristRotation,
      dimensions,
    );

  const rightArm =
    calculateArm(
      rightShoulder,
      upperSpineQuaternion,
      pose.rightArm.shoulderRotation,
      pose.rightArm.elbowRotation,
      pose.rightArm.wristRotation,
      dimensions,
    );

  const leftHip =
    pelvis
      .clone()
      .add(
        new THREE.Vector3(
          hipHalfWidth,
          -0.02,
          0,
        ).applyQuaternion(
          pelvisQuaternion,
        ),
      );

  const rightHip =
    pelvis
      .clone()
      .add(
        new THREE.Vector3(
          -hipHalfWidth,
          -0.02,
          0,
        ).applyQuaternion(
          pelvisQuaternion,
        ),
      );

  const leftLeg =
    calculateLeg(
      leftHip,
      pelvisQuaternion,
      pose.leftLeg.hipRotation,
      pose.leftLeg.kneeRotation,
      pose.leftLeg.ankleRotation,
      dimensions,
      footHeight,
    );

  const rightLeg =
    calculateLeg(
      rightHip,
      pelvisQuaternion,
      pose.rightLeg.hipRotation,
      pose.rightLeg.kneeRotation,
      pose.rightLeg.ankleRotation,
      dimensions,
      footHeight,
    );

  const torsoCenter =
    pointOnSegment(
      pelvis,
      neckBase,
      0.56,
    );

  const segmentCenters:
    SegmentCenter[] = [
      {
        name: "head",
        mass: masses.head,
        position: toPoint3D(
          head,
        ),
      },

      {
        name: "torso",
        mass: masses.torso,
        position: toPoint3D(
          torsoCenter,
        ),
      },

      {
        name: "pelvis",
        mass: masses.pelvis,
        position: toPoint3D(
          pelvis,
        ),
      },

      {
        name: "leftUpperArm",
        mass:
          masses.leftUpperArm,
        position: toPoint3D(
          leftArm.upperArmCenter,
        ),
      },

      {
        name:
          "leftForearmAndHand",
        mass:
          masses.leftForearmAndHand,
        position: toPoint3D(
          leftArm.forearmHandCenter,
        ),
      },

      {
        name: "rightUpperArm",
        mass:
          masses.rightUpperArm,
        position: toPoint3D(
          rightArm.upperArmCenter,
        ),
      },

      {
        name:
          "rightForearmAndHand",
        mass:
          masses.rightForearmAndHand,
        position: toPoint3D(
          rightArm.forearmHandCenter,
        ),
      },

      {
        name: "leftThigh",
        mass:
          masses.leftThigh,
        position: toPoint3D(
          leftLeg.thighCenter,
        ),
      },

      {
        name:
          "leftLowerLegAndFoot",
        mass:
          masses.leftLowerLegAndFoot,
        position: toPoint3D(
          leftLeg
            .lowerLegFootCenter,
        ),
      },

      {
        name: "rightThigh",
        mass:
          masses.rightThigh,
        position: toPoint3D(
          rightLeg.thighCenter,
        ),
      },

      {
        name:
          "rightLowerLegAndFoot",
        mass:
          masses.rightLowerLegAndFoot,
        position: toPoint3D(
          rightLeg
            .lowerLegFootCenter,
        ),
      },
    ];

  const totalMass =
    segmentCenters.reduce(
      (
        total,
        segment,
      ) =>
        total + segment.mass,
      0,
    );

  const weighted =
    segmentCenters.reduce<Point3D>(
      (
        total,
        segment,
      ): Point3D => [
        total[0] +
          segment.position[0] *
          segment.mass,

        total[1] +
          segment.position[1] *
          segment.mass,

        total[2] +
          segment.position[2] *
          segment.mass,
      ],
      [
        0,
        0,
        0,
      ],
    );

  const centerOfMass: Point3D =
    totalMass > 0
      ? [
          weighted[0] / totalMass,
          weighted[1] / totalMass,
          weighted[2] / totalMass,
        ]
      : [
          0,
          0,
          0,
        ];

  const leftFootEuler =
    new THREE.Euler().setFromQuaternion(
      leftLeg.footQuaternion,
      "XYZ",
    );

  const rightFootEuler =
    new THREE.Euler().setFromQuaternion(
      rightLeg.footQuaternion,
      "XYZ",
    );

  return {
    segmentCenters,
    totalMass,
    centerOfMass,

    orientations: {
      leftFootYawDeg:
        THREE.MathUtils.radToDeg(
          leftFootEuler.y,
        ),

      rightFootYawDeg:
        THREE.MathUtils.radToDeg(
          rightFootEuler.y,
        ),
    },

    soleVertices: {
      left:
        leftLeg.soleVertices.map(
          toPoint3D,
        ),

      right:
        rightLeg.soleVertices.map(
          toPoint3D,
        ),
    },

    joints: {
      pelvis:
        toPoint3D(pelvis),

      lowerSpine:
        toPoint3D(lowerSpine),

      upperSpine:
        toPoint3D(upperSpine),

      neck:
        toPoint3D(neckBase),

      head:
        toPoint3D(head),

      leftShoulder:
        toPoint3D(leftShoulder),

      leftElbow:
        toPoint3D(leftArm.elbow),

      leftWrist:
        toPoint3D(leftArm.wrist),

      leftHand:
        toPoint3D(leftArm.hand),

      rightShoulder:
        toPoint3D(rightShoulder),

      rightElbow:
        toPoint3D(rightArm.elbow),

      rightWrist:
        toPoint3D(rightArm.wrist),

      rightHand:
        toPoint3D(rightArm.hand),

      leftHip:
        toPoint3D(leftHip),

      leftKnee:
        toPoint3D(leftLeg.knee),

      leftAnkle:
        toPoint3D(leftLeg.ankle),

      leftFoot:
        toPoint3D(leftLeg.foot),

      rightHip:
        toPoint3D(rightHip),

      rightKnee:
        toPoint3D(rightLeg.knee),

      rightAnkle:
        toPoint3D(rightLeg.ankle),

      rightFoot:
        toPoint3D(rightLeg.foot),
    },
  };
}

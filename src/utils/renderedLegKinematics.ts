import * as THREE from "three";

import type {
  BodyDimensions,
} from "../models/bodyModel";

import type {
  LegPose,
  Point3D,
  Rotation3D,
} from "../models/wrestlerPose";

export interface RenderedLegJoints {
  hip: Point3D;
  knee: Point3D;
  ankle: Point3D;
  foot: Point3D;
}

interface RenderedLegInput {
  hip: Point3D;
  pose: LegPose;
  dimensions: BodyDimensions;
  footHeight: number;
}

function quaternionFromDegrees(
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

function toPoint(
  vector: THREE.Vector3,
): Point3D {
  return [
    vector.x,
    vector.y,
    vector.z,
  ];
}

export function calculateRenderedLegJoints({
  hip,
  pose,
  dimensions,
  footHeight,
}: RenderedLegInput): RenderedLegJoints {
  const hipVector =
    new THREE.Vector3(...hip);

  /*
   * ArticulatedLegでは、位置だけがmovedHipとして
   * 骨盤回転後の座標を受け取る。
   *
   * 脚の向きはhipRotationから開始し、
   * pelvisQuaternionは親回転として与えられていない。
   */
  const hipQuaternion =
    quaternionFromDegrees(
      pose.hipRotation,
    );

  const kneeVector =
    hipVector
      .clone()
      .add(
        new THREE.Vector3(
          0,
          -dimensions.thighLength,
          0,
        ).applyQuaternion(
          hipQuaternion,
        ),
      );

  const kneeQuaternion =
    hipQuaternion
      .clone()
      .multiply(
        quaternionFromDegrees(
          pose.kneeRotation,
        ),
      );

  const ankleVector =
    kneeVector
      .clone()
      .add(
        new THREE.Vector3(
          0,
          -dimensions.lowerLegLength,
          0,
        ).applyQuaternion(
          kneeQuaternion,
        ),
      );

  const ankleQuaternion =
    kneeQuaternion
      .clone()
      .multiply(
        quaternionFromDegrees(
          pose.ankleRotation,
        ),
      );

  const footVector =
    ankleVector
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

  return {
    hip: [...hip],
    knee: toPoint(kneeVector),
    ankle: toPoint(ankleVector),
    foot: toPoint(footVector),
  };
}

import * as THREE from "three";

import type {
  LegPose,
  Point3D,
  Rotation3D,
} from "../models/wrestlerPose";

interface LegGeometry {
  thighLength: number;
  lowerLegLength: number;
  footLength: number;
  footHeight: number;
  lowerLegRadius: number;
}

interface GroundedLegSolution {
  pose: LegPose;
  knee: Point3D;
  ankle: Point3D;
  reachable: boolean;
}

function rotationToQuaternion(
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

function quaternionToRotation(
  quaternion: THREE.Quaternion,
): Rotation3D {
  const euler =
    new THREE.Euler()
      .setFromQuaternion(
        quaternion,
        "XYZ",
      );

  return [
    THREE.MathUtils.radToDeg(
      euler.x,
    ),
    THREE.MathUtils.radToDeg(
      euler.y,
    ),
    THREE.MathUtils.radToDeg(
      euler.z,
    ),
  ];
}

function clamp(
  value: number,
  minimum: number,
  maximum: number,
): number {
  return Math.min(
    Math.max(
      value,
      minimum,
    ),
    maximum,
  );
}

export function calculateFreeFootAnchor(
  hip: Point3D,
  pose: LegPose,
  geometry: LegGeometry,
  parentRotation: Rotation3D = [
    0,
    0,
    0,
  ],
): Point3D {
  const hipVector =
    new THREE.Vector3(...hip);

  const hipQuaternion =
    rotationToQuaternion(
      parentRotation,
    )
      .multiply(
        rotationToQuaternion(
          pose.hipRotation,
        ),
      );

  const kneeVector =
    hipVector
      .clone()
      .add(
        new THREE.Vector3(
          0,
          -geometry.thighLength,
          0,
        ).applyQuaternion(
          hipQuaternion,
        ),
      );

  const kneeQuaternion =
    rotationToQuaternion(
      pose.kneeRotation,
    );

  const lowerLegQuaternion =
    hipQuaternion
      .clone()
      .multiply(
        kneeQuaternion,
      );

  const ankleVector =
    kneeVector
      .clone()
      .add(
        new THREE.Vector3(
          0,
          -geometry.lowerLegLength,
          0,
        ).applyQuaternion(
          lowerLegQuaternion,
        ),
      );

  const ankleQuaternion =
    rotationToQuaternion(
      pose.ankleRotation,
    );

  const footQuaternion =
    lowerLegQuaternion
      .clone()
      .multiply(
        ankleQuaternion,
      );

  /*
   * ArticulatedLeg内の足部box中心。
   */
  const footCenter =
    ankleVector
      .clone()
      .add(
        new THREE.Vector3(
          0,
          -geometry.footHeight / 2,
          geometry.footLength * 0.38,
        ).applyQuaternion(
          footQuaternion,
        ),
      );

  /*
   * GroundedLegが期待する足裏アンカーへ変換する。
   */
  return [
    footCenter.x,
    Math.max(
      0,
      footCenter.y -
        geometry.footHeight / 2,
    ),
    footCenter.z -
      geometry.footLength * 0.25,
  ];
}

export function solveGroundedLegPose(
  hip: Point3D,
  footAnchor: Point3D,
  currentPose: LegPose,
  geometry: LegGeometry,
  side: "left" | "right",
): GroundedLegSolution {
  const hipVector =
    new THREE.Vector3(...hip);

  const ankleVector =
    new THREE.Vector3(
      footAnchor[0],
      footAnchor[1] +
        geometry.footHeight +
        geometry.lowerLegRadius * 0.55,
      footAnchor[2],
    );

  const hipToAnkle =
    ankleVector
      .clone()
      .sub(
        hipVector,
      );

  const rawDistance =
    hipToAnkle.length();

  const maximumDistance =
    geometry.thighLength +
    geometry.lowerLegLength -
    0.005;

  const minimumDistance =
    Math.abs(
      geometry.thighLength -
      geometry.lowerLegLength,
    ) + 0.005;

  const reachable =
    rawDistance <=
      maximumDistance &&
    rawDistance >=
      minimumDistance;

  const distance =
    clamp(
      rawDistance,
      minimumDistance,
      maximumDistance,
    );

  const direction =
    rawDistance > 0.0001
      ? hipToAnkle
          .clone()
          .normalize()
      : new THREE.Vector3(
          0,
          -1,
          0,
        );

  const along =
    (
      geometry.thighLength *
        geometry.thighLength -
      geometry.lowerLegLength *
        geometry.lowerLegLength +
      distance *
        distance
    ) /
    (
      2 *
      distance
    );

  const perpendicularLength =
    Math.sqrt(
      Math.max(
        geometry.thighLength *
          geometry.thighLength -
        along *
          along,
        0,
      ),
    );

  const basePoint =
    hipVector
      .clone()
      .add(
        direction
          .clone()
          .multiplyScalar(
            along,
          ),
      );

  const forward =
    new THREE.Vector3(
      0,
      0,
      1,
    );

  let perpendicular =
    forward
      .clone()
      .sub(
        direction
          .clone()
          .multiplyScalar(
            forward.dot(
              direction,
            ),
          ),
      );

  if (
    perpendicular.lengthSq() <
    0.0001
  ) {
    perpendicular =
      new THREE.Vector3(
        side === "left"
          ? -1
          : 1,
        0,
        0,
      );
  }

  perpendicular.normalize();

  perpendicular.x +=
    side === "left"
      ? -0.16
      : 0.16;

  perpendicular.normalize();

  const kneeVector =
    basePoint
      .clone()
      .add(
        perpendicular
          .multiplyScalar(
            perpendicularLength,
          ),
      );

  const actualAnkle =
    reachable
      ? ankleVector
      : hipVector
          .clone()
          .add(
            direction
              .clone()
              .multiplyScalar(
                distance,
              ),
          );

  const thighDirection =
    kneeVector
      .clone()
      .sub(
        hipVector,
      )
      .normalize();

  const lowerLegDirection =
    actualAnkle
      .clone()
      .sub(
        kneeVector,
      )
      .normalize();

  const referenceDirection =
    new THREE.Vector3(
      0,
      -1,
      0,
    );

  const hipQuaternion =
    new THREE.Quaternion()
      .setFromUnitVectors(
        referenceDirection,
        thighDirection,
      );

  const lowerLegWorldQuaternion =
    new THREE.Quaternion()
      .setFromUnitVectors(
        referenceDirection,
        lowerLegDirection,
      );

  const kneeLocalQuaternion =
    hipQuaternion
      .clone()
      .invert()
      .multiply(
        lowerLegWorldQuaternion,
      )
      .normalize();

  /*
   * 足部をワールド座標で概ね水平に保つ。
   */
  const ankleLocalQuaternion =
    lowerLegWorldQuaternion
      .clone()
      .invert();

  const pose: LegPose = {
    ...currentPose,

    hipRotation:
      quaternionToRotation(
        hipQuaternion,
      ),

    kneeRotation:
      quaternionToRotation(
        kneeLocalQuaternion,
      ),

    ankleRotation:
      quaternionToRotation(
        ankleLocalQuaternion,
      ),

    footTarget: [
      footAnchor[0],
      footAnchor[1],
      footAnchor[2],
    ],

    grounded: true,
  };

  return {
    pose,

    knee: [
      kneeVector.x,
      kneeVector.y,
      kneeVector.z,
    ],

    ankle: [
      actualAnkle.x,
      actualAnkle.y,
      actualAnkle.z,
    ],

    reachable,
  };
}

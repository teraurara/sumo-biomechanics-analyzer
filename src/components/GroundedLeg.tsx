import { useMemo } from "react";
import * as THREE from "three";

import type {
  Point3D,
} from "../models/wrestlerPose";

interface GroundedLegProps {
  hip: Point3D;
  footAnchor: Point3D;
  thighLength: number;
  lowerLegLength: number;
  footLength: number;
  footWidth: number;
  footHeight: number;
  thighRadius: number;
  lowerLegRadius: number;
  color: string;
  side: "left" | "right";
}

interface LinkProps {
  start: Point3D;
  end: Point3D;
  radius: number;
  color: string;
}

function Link({
  start,
  end,
  radius,
  color,
}: LinkProps) {
  const startVector =
    new THREE.Vector3(...start);

  const endVector =
    new THREE.Vector3(...end);

  const direction =
    endVector
      .clone()
      .sub(startVector);

  const length =
    direction.length();

  const midpoint =
    startVector
      .clone()
      .add(endVector)
      .multiplyScalar(0.5);

  const quaternion =
    useMemo(() => {
      if (length < 0.0001) {
        return new THREE.Quaternion();
      }

      return new THREE.Quaternion()
        .setFromUnitVectors(
          new THREE.Vector3(
            0,
            1,
            0,
          ),
          direction
            .clone()
            .normalize(),
        );
    }, [
      direction.x,
      direction.y,
      direction.z,
      length,
    ]);

  if (length < 0.0001) {
    return null;
  }

  return (
    <mesh
      position={[
        midpoint.x,
        midpoint.y,
        midpoint.z,
      ]}
      quaternion={quaternion}
      castShadow
      receiveShadow
    >
      <cylinderGeometry
        args={[
          radius,
          radius,
          length,
          20,
        ]}
      />

      <meshStandardMaterial
        color={color}
        roughness={0.7}
      />
    </mesh>
  );
}

function clamp(
  value: number,
  minimum: number,
  maximum: number,
) {
  return Math.min(
    Math.max(
      value,
      minimum,
    ),
    maximum,
  );
}

export default function GroundedLeg({
  hip,
  footAnchor,
  thighLength,
  lowerLegLength,
  footLength,
  footWidth,
  footHeight,
  thighRadius,
  lowerLegRadius,
  color,
  side,
}: GroundedLegProps) {
  const ankle: Point3D = [
    footAnchor[0],
    footAnchor[1] +
      footHeight +
      lowerLegRadius * 0.55,
    footAnchor[2],
  ];

  const hipVector =
    new THREE.Vector3(...hip);

  const ankleVector =
    new THREE.Vector3(...ankle);

  const hipToAnkle =
    ankleVector
      .clone()
      .sub(hipVector);

  const rawDistance =
    hipToAnkle.length();

  const maximumDistance =
    thighLength +
    lowerLegLength -
    0.005;

  const minimumDistance =
    Math.abs(
      thighLength -
      lowerLegLength,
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
      thighLength *
        thighLength -
      lowerLegLength *
        lowerLegLength +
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
        thighLength *
          thighLength -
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

  /*
   * 膝が身体の前方へ出るための基準方向。
   * 左右の脚で少し外側にも開く。
   */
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

  const knee: Point3D = [
    kneeVector.x,
    kneeVector.y,
    kneeVector.z,
  ];

  const actualAnkleVector =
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

  const actualAnkle: Point3D = [
    actualAnkleVector.x,
    actualAnkleVector.y,
    actualAnkleVector.z,
  ];

  const legColor =
    reachable
      ? color
      : "#ff3030";

  return (
    <group>
      <Link
        start={hip}
        end={knee}
        radius={thighRadius}
        color={legColor}
      />

      <Link
        start={knee}
        end={actualAnkle}
        radius={lowerLegRadius}
        color={legColor}
      />

      <mesh
        position={hip}
        castShadow
        receiveShadow
      >
        <sphereGeometry
          args={[
            thighRadius * 1.12,
            22,
            22,
          ]}
        />

        <meshStandardMaterial
          color="#57d9c4"
          roughness={0.65}
        />
      </mesh>

      <mesh
        position={knee}
        castShadow
        receiveShadow
      >
        <sphereGeometry
          args={[
            thighRadius * 0.92,
            22,
            22,
          ]}
        />

        <meshStandardMaterial
          color={legColor}
          roughness={0.65}
        />
      </mesh>

      <mesh
        position={actualAnkle}
        castShadow
        receiveShadow
      >
        <sphereGeometry
          args={[
            lowerLegRadius * 0.88,
            22,
            22,
          ]}
        />

        <meshStandardMaterial
          color={legColor}
          roughness={0.65}
        />
      </mesh>

      <mesh
        position={[
          footAnchor[0],
          footAnchor[1] +
            footHeight / 2,
          footAnchor[2] +
            footLength * 0.25,
        ]}
        castShadow
        receiveShadow
      >
        <boxGeometry
          args={[
            footWidth,
            footHeight,
            footLength,
          ]}
        />

        <meshStandardMaterial
          color={
            reachable
              ? "#36c6b0"
              : "#ff3030"
          }
          roughness={0.75}
        />
      </mesh>

      <mesh
        position={[
          footAnchor[0],
          footAnchor[1] +
            0.012,
          footAnchor[2] +
            footLength * 0.25,
        ]}
      >
        <cylinderGeometry
          args={[
            footWidth * 0.6,
            footWidth * 0.6,
            0.02,
            24,
          ]}
        />

        <meshStandardMaterial
          color="#2a8dff"
          transparent
          opacity={0.5}
        />
      </mesh>
    </group>
  );
}

import { useMemo } from "react";
import * as THREE from "three";

import type {
  Point3D,
} from "../models/wrestlerPose";

interface ShoulderGirdleProps {
  shoulderHalfWidth: number;
  radius: number;
  color: string;
  highlighted: boolean;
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
    useMemo(
      () =>
        new THREE.Quaternion()
          .setFromUnitVectors(
            new THREE.Vector3(
              0,
              1,
              0,
            ),
            direction
              .clone()
              .normalize(),
          ),
      [
        direction.x,
        direction.y,
        direction.z,
      ],
    );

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
          18,
        ]}
      />

      <meshStandardMaterial
        color={color}
        roughness={0.7}
      />
    </mesh>
  );
}

export default function ShoulderGirdle({
  shoulderHalfWidth,
  radius,
  color,
  highlighted,
}: ShoulderGirdleProps) {
  const displayColor =
    highlighted
      ? "#ffd84d"
      : color;

  const center: Point3D = [
    0,
    0,
    0,
  ];

  const leftShoulder: Point3D = [
    -shoulderHalfWidth,
    0,
    0,
  ];

  const rightShoulder: Point3D = [
    shoulderHalfWidth,
    0,
    0,
  ];

  return (
    <group>
      <mesh
        castShadow
        receiveShadow
      >
        <sphereGeometry
          args={[
            radius * 1.25,
            20,
            20,
          ]}
        />

        <meshStandardMaterial
          color={displayColor}
          roughness={0.68}
        />
      </mesh>

      <Link
        start={center}
        end={leftShoulder}
        radius={radius}
        color={displayColor}
      />

      <Link
        start={center}
        end={rightShoulder}
        radius={radius}
        color={displayColor}
      />
    </group>
  );
}

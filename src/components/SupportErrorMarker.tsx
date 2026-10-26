import { useMemo } from "react";
import * as THREE from "three";
import { Line } from "@react-three/drei";

import type {
  SupportReport,
} from "../models/supportReport";

interface SupportErrorMarkerProps {
  report: SupportReport | null;
  visible: boolean;
  surfaceY: number;
}

function getErrorColor(
  distance: number,
): string {
  if (distance < 0.1) {
    return "#35d07f";
  }

  if (distance < 0.3) {
    return "#ffd84d";
  }

  return "#ff4655";
}

export default function SupportErrorMarker({
  report,
  visible,
  surfaceY,
}: SupportErrorMarkerProps) {
  const markerData = useMemo(() => {
    if (!report) {
      return null;
    }

    const actual =
      new THREE.Vector3(
        report.secondaryFootWorld[0],
        surfaceY,
        report.secondaryFootWorld[2],
      );

    const target =
      new THREE.Vector3(
        report.targetPosition[0],
        surfaceY,
        report.targetPosition[2],
      );

    const direction =
      target
        .clone()
        .sub(actual);

    const distance =
      direction.length();

    const color =
      getErrorColor(distance);

    const midpoint =
      actual
        .clone()
        .add(target)
        .multiplyScalar(0.5);

    const yaw =
      distance > 0.0001
        ? Math.atan2(
            direction.x,
            direction.z,
          )
        : 0;

    return {
      actual,
      target,
      distance,
      color,
      midpoint,
      yaw,
    };
  }, [
    report,
    surfaceY,
  ]);

  if (
    !visible ||
    !report ||
    !markerData
  ) {
    return null;
  }

  const {
    actual,
    target,
    distance,
    color,
    midpoint,
    yaw,
  } = markerData;

  return (
    <group>
      <Line
        points={[
          [
            actual.x,
            actual.y,
            actual.z,
          ],
          [
            target.x,
            target.y,
            target.z,
          ],
        ]}
        color={color}
        lineWidth={4}
        dashed
        dashSize={0.08}
        gapSize={0.04}
        depthTest={false}
      />

      <mesh
        position={[
          actual.x,
          actual.y + 0.008,
          actual.z,
        ]}
        rotation={[
          -Math.PI / 2,
          0,
          0,
        ]}
        renderOrder={20}
      >
        <ringGeometry
          args={[
            0.11,
            0.15,
            36,
          ]}
        />

        <meshBasicMaterial
          color="#ffd84d"
          transparent
          opacity={0.95}
          depthTest={false}
        />
      </mesh>

      <mesh
        position={[
          target.x,
          target.y + 0.009,
          target.z,
        ]}
        rotation={[
          -Math.PI / 2,
          0,
          0,
        ]}
        renderOrder={21}
      >
        <ringGeometry
          args={[
            0.11,
            0.15,
            36,
          ]}
        />

        <meshBasicMaterial
          color="#2a8dff"
          transparent
          opacity={0.95}
          depthTest={false}
        />
      </mesh>

      {distance > 0.025 && (
        <group
          position={[
            midpoint.x,
            midpoint.y + 0.025,
            midpoint.z,
          ]}
          rotation={[
            0,
            yaw,
            0,
          ]}
        >
          <mesh
            position={[
              0,
              0,
              distance * 0.18,
            ]}
            rotation={[
              Math.PI / 2,
              0,
              0,
            ]}
            renderOrder={22}
          >
            <coneGeometry
              args={[
                0.055,
                0.16,
                20,
              ]}
            />

            <meshBasicMaterial
              color={color}
              transparent
              opacity={0.95}
              depthTest={false}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

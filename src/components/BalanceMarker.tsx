import { useMemo } from "react";
import * as THREE from "three";

import { Line } from "@react-three/drei";

import type {
  BalanceReport,
} from "../models/balanceReport";

interface BalanceMarkerProps {
  report: BalanceReport | null;
  visible: boolean;
}

function getStatusColor(
  report: BalanceReport,
): string {
  if (!report.supported) {
    return "#ff4050";
  }

  if (report.edgeDistance < 0.1) {
    return "#ffd84d";
  }

  return "#35d07f";
}

export default function BalanceMarker({
  report,
  visible,
}: BalanceMarkerProps) {
  if (!visible || !report) {
    return null;
  }

  const supportShape =
    useMemo(() => {
      if (
        !report ||
        report.supportPolygon.length <
          3
      ) {
        return null;
      }

      const shape =
        new THREE.Shape();

      const first =
        report.supportPolygon[0];

      shape.moveTo(
        first.x,
        first.z,
      );

      for (
        let index = 1;
        index <
          report.supportPolygon.length;
        index += 1
      ) {
        const point =
          report.supportPolygon[index];

        shape.lineTo(
          point.x,
          point.z,
        );
      }

      shape.closePath();

      return shape;
    }, [
      report,
    ]);

  const color =
    getStatusColor(report);

  const center =
    report.centerOfMassWorld;

  const projected =
    report.projectedCenterOfMass;

  return (
    <group>
      <mesh
        position={center}
        renderOrder={30}
      >
        <sphereGeometry
          args={[
            0.085,
            24,
            24,
          ]}
        />

        <meshBasicMaterial
          color={color}
          depthTest={false}
        />
      </mesh>

      <Line
        points={[
          center,
          projected,
        ]}
        color={color}
        lineWidth={3}
        dashed
        dashSize={0.06}
        gapSize={0.035}
        depthTest={false}
      />

      <mesh
        position={[
          projected[0],
          projected[1] + 0.01,
          projected[2],
        ]}
        rotation={[
          -Math.PI / 2,
          0,
          0,
        ]}
        renderOrder={31}
      >
        <ringGeometry
          args={[
            0.09,
            0.135,
            36,
          ]}
        />

        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.95}
          depthTest={false}
        />
      </mesh>

      {supportShape && (
        <mesh
          rotation={[
            -Math.PI / 2,
            0,
            0,
          ]}
          position={[
            0,
            projected[1] + 0.004,
            0,
          ]}
          renderOrder={29}
        >
          <shapeGeometry
            args={[
              supportShape,
            ]}
          />

          <meshBasicMaterial
            color="#36c6b0"
            transparent
            opacity={0.2}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}

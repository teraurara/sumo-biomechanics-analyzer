import {
  useMemo,
} from "react";

import * as THREE from "three";

import {
  Line,
} from "@react-three/drei";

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

  if (
    report.edgeDistance <
    0.1
  ) {
    return "#ffd84d";
  }

  return "#35d07f";
}

function ContactPoint({
  point,
  color,
  name,
}: {
  point: [
    number,
    number,
    number,
  ];
  color: string;
  name: string;
}) {
  return (
    <mesh
      name={name}
      position={[
        point[0],
        point[1] + 0.018,
        point[2],
      ]}
      renderOrder={35}
    >
      <sphereGeometry
        args={[
          0.026,
          14,
          14,
        ]}
      />

      <meshBasicMaterial
        color={color}
        depthTest={false}
      />
    </mesh>
  );
}

export default function BalanceMarker({
  report,
  visible,
}: BalanceMarkerProps) {
  /*
   * Hookは早期returnより前で必ず呼ぶ。
   * reportがnullから値ありへ変化しても
   * Hook順序を維持する。
   */
  const supportShape =
    useMemo(() => {
      if (
        !report ||
        report.contact.type !==
          "area" ||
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

  if (
    !visible ||
    !report
  ) {
    return null;
  }

  const color =
    getStatusColor(report);

  const center =
    report.centerOfMassWorld;

  const projected =
    report.projectedCenterOfMass;

  const activePoints =
    report.contact.activePoints;

  const maximumPenetration =
    Math.max(
      report.contact.left
        .penetrationDepth,
      report.contact.right
        .penetrationDepth,
    );

  return (
    <group>
      {report.contact.leftPoints.map(
        (
          point,
          index,
        ) => (
          <ContactPoint
            key={
              `left-contact-${index}`
            }
            point={point}
            color="#36c6b0"
            name="leftSoleContact"
          />
        ),
      )}

      {report.contact.rightPoints.map(
        (
          point,
          index,
        ) => (
          <ContactPoint
            key={
              `right-contact-${index}`
            }
            point={point}
            color="#00bfff"
            name="rightSoleContact"
          />
        ),
      )}

      {activePoints.length === 1 && (
        <mesh
          position={[
            activePoints[0][0],
            activePoints[0][1] +
              0.012,
            activePoints[0][2],
          ]}
          rotation={[
            -Math.PI / 2,
            0,
            0,
          ]}
          renderOrder={36}
        >
          <ringGeometry
            args={[
              0.05,
              0.075,
              24,
            ]}
          />

          <meshBasicMaterial
            color="#ff8c00"
            depthTest={false}
          />
        </mesh>
      )}

      {activePoints.length === 2 && (
        <Line
          points={[
            [
              activePoints[0][0],
              activePoints[0][1] +
                0.014,
              activePoints[0][2],
            ],
            [
              activePoints[1][0],
              activePoints[1][1] +
                0.014,
              activePoints[1][2],
            ],
          ]}
          color="#ffd84d"
          lineWidth={6}
          depthTest={false}
        />
      )}

      {supportShape && (
        <mesh
          rotation={[
            Math.PI / 2,
            0,
            0,
          ]}
          position={[
            0,
            projected[1] +
              0.004,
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

      {maximumPenetration >
        0.002 && (
        <mesh
          position={[
            activePoints[0]?.[0] ??
              projected[0],
            projected[1] +
              0.035,
            activePoints[0]?.[2] ??
              projected[2],
          ]}
          rotation={[
            -Math.PI / 2,
            0,
            0,
          ]}
          renderOrder={38}
        >
          <ringGeometry
            args={[
              0.12,
              0.17,
              32,
            ]}
          />

          <meshBasicMaterial
            color="#ff2020"
            transparent
            opacity={0.95}
            depthTest={false}
          />
        </mesh>
      )}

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
          projected[1] +
            0.01,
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
    </group>
  );
}

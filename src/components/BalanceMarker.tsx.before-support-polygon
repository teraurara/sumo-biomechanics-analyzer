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

      {report.supportBounds && (
        <mesh
          position={[
            (
              report.supportBounds
                .minimumX +
              report.supportBounds
                .maximumX
            ) / 2,

            projected[1] + 0.004,

            (
              report.supportBounds
                .minimumZ +
              report.supportBounds
                .maximumZ
            ) / 2,
          ]}
          rotation={[
            -Math.PI / 2,
            0,
            0,
          ]}
          renderOrder={29}
        >
          <planeGeometry
            args={[
              Math.max(
                report.supportBounds
                  .maximumX -
                report.supportBounds
                  .minimumX,
                0.02,
              ),

              Math.max(
                report.supportBounds
                  .maximumZ -
                report.supportBounds
                  .minimumZ,
                0.02,
              ),
            ]}
          />

          <meshBasicMaterial
            color="#36c6b0"
            transparent
            opacity={0.18}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}

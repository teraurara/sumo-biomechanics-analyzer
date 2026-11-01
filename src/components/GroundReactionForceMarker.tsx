import {
  Line,
} from "@react-three/drei";

import type {
  StaticFootLoad,
  StaticLoadReport,
} from "../models/staticLoadReport";

interface GroundReactionForceMarkerProps {
  report:
    StaticLoadReport | null;

  visible: boolean;
}

const FORCE_ARROW_SCALE =
  0.0012;

function ForceArrow({
  load,
  color,
}: {
  load: StaticFootLoad;
  color: string;
}) {
  if (
    !load.contact ||
    !load.contactCenter ||
    load.verticalForceN <= 0
  ) {
    return null;
  }

  const start = [
    load.contactCenter[0],
    load.contactCenter[1] +
      0.025,
    load.contactCenter[2],
  ] as [
    number,
    number,
    number,
  ];

  const arrowLength =
    Math.min(
      Math.max(
        load.verticalForceN *
          FORCE_ARROW_SCALE,
        0.12,
      ),
      2.2,
    );

  const end = [
    start[0],
    start[1] +
      arrowLength,
    start[2],
  ] as [
    number,
    number,
    number,
  ];

  return (
    <group>
      <Line
        points={[
          start,
          end,
        ]}
        color={color}
        lineWidth={7}
        depthTest={false}
      />

      <mesh
        position={end}
        renderOrder={45}
      >
        <coneGeometry
          args={[
            0.065,
            0.18,
            20,
          ]}
        />

        <meshBasicMaterial
          color={color}
          depthTest={false}
        />
      </mesh>
    </group>
  );
}

export default function GroundReactionForceMarker({
  report,
  visible,
}: GroundReactionForceMarkerProps) {
  if (
    !visible ||
    !report ||
    !report.valid
  ) {
    return null;
  }

  return (
    <group>
      <ForceArrow
        load={report.left}
        color="#36c6b0"
      />

      <ForceArrow
        load={report.right}
        color="#00bfff"
      />

      {report.reconstructedCenter && (
        <mesh
          position={[
            report
              .reconstructedCenter[0],

            report
              .reconstructedCenter[1] +
              0.018,

            report
              .reconstructedCenter[2],
          ]}
          rotation={[
            -Math.PI / 2,
            0,
            0,
          ]}
          renderOrder={44}
        >
          <ringGeometry
            args={[
              0.045,
              0.07,
              24,
            ]}
          />

          <meshBasicMaterial
            color={
              report
                .supportLineResidualM >
              0.1
                ? "#ff8a8a"
                : "#ffffff"
            }
            depthTest={false}
          />
        </mesh>
      )}
    </group>
  );
}

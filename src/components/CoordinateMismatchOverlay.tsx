import { Line } from "@react-three/drei";

import type {
  Point3D,
} from "../models/wrestlerPose";

interface JointComparison {
  id: string;
  label: string;
  rendered: Point3D;
  analyzed: Point3D;
}

interface CoordinateMismatchOverlayProps {
  comparisons: JointComparison[];
  visible: boolean;
}

function distance(
  first: Point3D,
  second: Point3D,
): number {
  const dx =
    second[0] - first[0];

  const dy =
    second[1] - first[1];

  const dz =
    second[2] - first[2];

  return Math.sqrt(
    dx * dx +
    dy * dy +
    dz * dz,
  );
}

function errorColor(
  value: number,
): string {
  if (value <= 0.01) {
    return "#35d07f";
  }

  if (value <= 0.03) {
    return "#ffd84d";
  }

  return "#ff4655";
}

export default function CoordinateMismatchOverlay({
  comparisons,
  visible,
}: CoordinateMismatchOverlayProps) {
  if (!visible) {
    return null;
  }

  const maximumError =
    comparisons.reduce(
      (
        maximum,
        comparison,
      ) =>
        Math.max(
          maximum,
          distance(
            comparison.rendered,
            comparison.analyzed,
          ),
        ),
      0,
    );

  const maximumColor =
    errorColor(maximumError);

  return (
    <group>
      {comparisons.map(
        (comparison) => {
          const error =
            distance(
              comparison.rendered,
              comparison.analyzed,
            );

          const color =
            errorColor(error);

          return (
            <group
              key={comparison.id}
            >
              <mesh
                position={
                  comparison.rendered
                }
                renderOrder={40}
              >
                <sphereGeometry
                  args={[
                    0.032,
                    16,
                    16,
                  ]}
                />

                <meshBasicMaterial
                  color="#ffd84d"
                  depthTest={false}
                />
              </mesh>

              <mesh
                position={
                  comparison.analyzed
                }
                renderOrder={41}
              >
                <sphereGeometry
                  args={[
                    0.025,
                    16,
                    16,
                  ]}
                />

                <meshBasicMaterial
                  color="#00e5ff"
                  depthTest={false}
                />
              </mesh>

              {error > 0.001 && (
                <Line
                  points={[
                    comparison.rendered,
                    comparison.analyzed,
                  ]}
                  color={color}
                  lineWidth={3}
                  depthTest={false}
                />
              )}
            </group>
          );
        },
      )}

      <group
        userData={{
          coordinateDiagnostics: {
            maximumError,
            maximumColor,

            comparisons:
              comparisons.map(
                (comparison) => ({
                  id:
                    comparison.id,

                  label:
                    comparison.label,

                  errorMeters:
                    distance(
                      comparison.rendered,
                      comparison.analyzed,
                    ),
                }),
              ),
          },
        }}
      />
    </group>
  );
}

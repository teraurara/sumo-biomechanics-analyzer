interface SupportTargetMarkerProps {
  x: number;
  y: number;
  z: number;
  yawDeg: number;
  visible: boolean;
}

export default function SupportTargetMarker({
  x,
  y,
  z,
  yawDeg,
  visible,
}: SupportTargetMarkerProps) {
  if (!visible) {
    return null;
  }

  const yawRadians =
    yawDeg * Math.PI / 180;

  return (
    <group
      position={[x, y, z]}
      rotation={[0, yawRadians, 0]}
    >
      <mesh
        rotation={[
          -Math.PI / 2,
          0,
          0,
        ]}
      >
        <ringGeometry
          args={[
            0.12,
            0.16,
            36,
          ]}
        />

        <meshBasicMaterial
          color="#2a8dff"
          transparent
          opacity={0.9}
          depthTest={false}
        />
      </mesh>

      <mesh
        position={[
          0,
          0.012,
          0.18,
        ]}
        rotation={[
          Math.PI / 2,
          0,
          0,
        ]}
      >
        <coneGeometry
          args={[
            0.055,
            0.16,
            20,
          ]}
        />

        <meshBasicMaterial
          color="#2a8dff"
          transparent
          opacity={0.9}
          depthTest={false}
        />
      </mesh>

      <mesh
        position={[
          0,
          0.006,
          0,
        ]}
        rotation={[
          -Math.PI / 2,
          0,
          0,
        ]}
      >
        <circleGeometry
          args={[
            0.035,
            24,
          ]}
        />

        <meshBasicMaterial
          color="#ffffff"
          depthTest={false}
        />
      </mesh>
    </group>
  );
}

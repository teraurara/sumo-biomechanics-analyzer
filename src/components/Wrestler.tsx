import * as THREE from "three";

type Point3D = [number, number, number];

interface LinkProps {
  start: Point3D;
  end: Point3D;
  radius: number;
  color?: string;
}

interface JointProps {
  position: Point3D;
  radius: number;
  color?: string;
}

interface WrestlerProps {
  position?: Point3D;
  heightCm?: number;
}

function Link({
  start,
  end,
  radius,
  color = "#f2f2f2",
}: LinkProps) {
  const startVector = new THREE.Vector3(...start);
  const endVector = new THREE.Vector3(...end);

  const midpoint = startVector
    .clone()
    .add(endVector)
    .multiplyScalar(0.5);

  const direction = endVector
    .clone()
    .sub(startVector);

  const length = direction.length();

  const quaternion = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.clone().normalize(),
  );

  return (
    <mesh
      position={[midpoint.x, midpoint.y, midpoint.z]}
      quaternion={quaternion}
      castShadow
      receiveShadow
    >
      <cylinderGeometry
        args={[radius, radius, length, 20]}
      />
      <meshStandardMaterial
        color={color}
        roughness={0.7}
      />
    </mesh>
  );
}

function Joint({
  position,
  radius,
  color = "#ffffff",
}: JointProps) {
  return (
    <mesh
      position={position}
      castShadow
      receiveShadow
    >
      <sphereGeometry args={[radius, 20, 20]} />
      <meshStandardMaterial
        color={color}
        roughness={0.65}
      />
    </mesh>
  );
}

export default function Wrestler({
  position = [0, 0, 0],
  heightCm = 180,
}: WrestlerProps) {
  const scale = heightCm / 180;

  const pelvis: Point3D = [0, 0.96, 0];
  const lowerSpine: Point3D = [0, 1.17, 0];
  const upperSpine: Point3D = [0, 1.39, 0];
  const neck: Point3D = [0, 1.52, 0];

  const leftShoulder: Point3D = [-0.23, 1.42, 0];
  const rightShoulder: Point3D = [0.23, 1.42, 0];

  const leftElbow: Point3D = [-0.39, 1.17, 0.02];
  const rightElbow: Point3D = [0.39, 1.17, 0.02];

  const leftWrist: Point3D = [-0.42, 0.94, 0.04];
  const rightWrist: Point3D = [0.42, 0.94, 0.04];

  const leftHand: Point3D = [-0.42, 0.84, 0.05];
  const rightHand: Point3D = [0.42, 0.84, 0.05];

  const leftHip: Point3D = [-0.12, 0.94, 0];
  const rightHip: Point3D = [0.12, 0.94, 0];

  const leftKnee: Point3D = [-0.15, 0.54, 0];
  const rightKnee: Point3D = [0.15, 0.54, 0];

  const leftAnkle: Point3D = [-0.16, 0.14, 0];
  const rightAnkle: Point3D = [0.16, 0.14, 0];

  return (
    <group
      position={position}
      scale={[scale, scale, scale]}
    >
      <mesh
        position={[0, 1.67, 0]}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[0.14, 24, 24]} />
        <meshStandardMaterial
          color="#ffffff"
          roughness={0.65}
        />
      </mesh>

      <Link
        start={neck}
        end={[0, 1.58, 0]}
        radius={0.07}
      />

      <Link
        start={pelvis}
        end={lowerSpine}
        radius={0.11}
      />
      <Link
        start={lowerSpine}
        end={upperSpine}
        radius={0.13}
      />
      <Link
        start={upperSpine}
        end={neck}
        radius={0.09}
      />

      <Joint
        position={lowerSpine}
        radius={0.12}
      />
      <Joint
        position={upperSpine}
        radius={0.14}
      />

      <mesh
        position={pelvis}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.32, 0.2, 0.2]} />
        <meshStandardMaterial
          color="#f0f0f0"
          roughness={0.7}
        />
      </mesh>

      <Link
        start={upperSpine}
        end={leftShoulder}
        radius={0.075}
      />
      <Link
        start={leftShoulder}
        end={leftElbow}
        radius={0.065}
      />
      <Link
        start={leftElbow}
        end={leftWrist}
        radius={0.055}
      />
      <Link
        start={leftWrist}
        end={leftHand}
        radius={0.05}
      />

      <Joint
        position={leftShoulder}
        radius={0.085}
      />
      <Joint
        position={leftElbow}
        radius={0.07}
      />
      <Joint
        position={leftWrist}
        radius={0.06}
      />
      <Joint
        position={leftHand}
        radius={0.07}
      />

      <Link
        start={upperSpine}
        end={rightShoulder}
        radius={0.075}
      />
      <Link
        start={rightShoulder}
        end={rightElbow}
        radius={0.065}
      />
      <Link
        start={rightElbow}
        end={rightWrist}
        radius={0.055}
      />
      <Link
        start={rightWrist}
        end={rightHand}
        radius={0.05}
      />

      <Joint
        position={rightShoulder}
        radius={0.085}
      />
      <Joint
        position={rightElbow}
        radius={0.07}
      />
      <Joint
        position={rightWrist}
        radius={0.06}
      />
      <Joint
        position={rightHand}
        radius={0.07}
      />

      <Link
        start={leftHip}
        end={leftKnee}
        radius={0.09}
      />
      <Link
        start={leftKnee}
        end={leftAnkle}
        radius={0.075}
      />

      <Joint
        position={leftHip}
        radius={0.1}
      />
      <Joint
        position={leftKnee}
        radius={0.085}
      />
      <Joint
        position={leftAnkle}
        radius={0.07}
      />

      <Link
        start={rightHip}
        end={rightKnee}
        radius={0.09}
      />
      <Link
        start={rightKnee}
        end={rightAnkle}
        radius={0.075}
      />

      <Joint
        position={rightHip}
        radius={0.1}
      />
      <Joint
        position={rightKnee}
        radius={0.085}
      />
      <Joint
        position={rightAnkle}
        radius={0.07}
      />

      <mesh
        position={[-0.16, 0.065, 0.07]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.14, 0.1, 0.32]} />
        <meshStandardMaterial
          color="#ffffff"
          roughness={0.75}
        />
      </mesh>

      <mesh
        position={[0.16, 0.065, 0.07]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[0.14, 0.1, 0.32]} />
        <meshStandardMaterial
          color="#ffffff"
          roughness={0.75}
        />
      </mesh>
    </group>
  );
}

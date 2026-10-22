import * as THREE from "three";
import {
  createBodyDimensions,
  createMassDistribution,
} from "../models/bodyModel";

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
  rotation?: Point3D;
  heightCm?: number;
  weightKg?: number;
  color?: string;
  role?: "subject" | "object";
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

  if (length <= 0.0001) {
    return null;
  }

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
  rotation = [0, 0, 0],
  heightCm = 180,
  weightKg = 120,
  color = "#ffffff",
  role = "object",
}: WrestlerProps) {
  const dimensions = createBodyDimensions({
    heightCm,
    weightKg,
  });

  const masses = createMassDistribution({
    heightCm,
    weightKg,
  });

  const heightScale = dimensions.heightM / 1.8;
  const thickness = dimensions.bodyThicknessScale;

  const footHeight = 0.1 * heightScale;
  const ankleY = footHeight + 0.07 * heightScale;
  const kneeY = ankleY + dimensions.lowerLegLength;
  const hipY = kneeY + dimensions.thighLength;

  const pelvis: Point3D = [0, hipY + 0.02, 0];

  const lowerSpine: Point3D = [
    0,
    hipY + dimensions.torsoLength * 0.38,
    0,
  ];

  const upperSpine: Point3D = [
    0,
    hipY + dimensions.torsoLength * 0.82,
    0,
  ];

  const neck: Point3D = [
    0,
    hipY + dimensions.torsoLength,
    0,
  ];

  const shoulderHalfWidth = dimensions.shoulderWidth / 2;
  const hipHalfWidth = dimensions.hipWidth / 2;

  const leftShoulder: Point3D = [
    -shoulderHalfWidth,
    upperSpine[1],
    0,
  ];

  const rightShoulder: Point3D = [
    shoulderHalfWidth,
    upperSpine[1],
    0,
  ];

  const armOutwardFactor = 0.52;

  const leftElbow: Point3D = [
    leftShoulder[0] -
      dimensions.upperArmLength * armOutwardFactor,
    leftShoulder[1] -
      dimensions.upperArmLength * 0.85,
    0.02,
  ];

  const rightElbow: Point3D = [
    rightShoulder[0] +
      dimensions.upperArmLength * armOutwardFactor,
    rightShoulder[1] -
      dimensions.upperArmLength * 0.85,
    0.02,
  ];

  const leftWrist: Point3D = [
    leftElbow[0] - dimensions.forearmLength * 0.12,
    leftElbow[1] - dimensions.forearmLength,
    0.04,
  ];

  const rightWrist: Point3D = [
    rightElbow[0] + dimensions.forearmLength * 0.12,
    rightElbow[1] - dimensions.forearmLength,
    0.04,
  ];

  const leftHand: Point3D = [
    leftWrist[0],
    leftWrist[1] - dimensions.handLength,
    0.06,
  ];

  const rightHand: Point3D = [
    rightWrist[0],
    rightWrist[1] - dimensions.handLength,
    0.06,
  ];

  const leftHip: Point3D = [
    -hipHalfWidth,
    hipY,
    0,
  ];

  const rightHip: Point3D = [
    hipHalfWidth,
    hipY,
    0,
  ];

  const leftKnee: Point3D = [
    -hipHalfWidth * 1.12,
    kneeY,
    0,
  ];

  const rightKnee: Point3D = [
    hipHalfWidth * 1.12,
    kneeY,
    0,
  ];

  const leftAnkle: Point3D = [
    -hipHalfWidth * 1.18,
    ankleY,
    0,
  ];

  const rightAnkle: Point3D = [
    hipHalfWidth * 1.18,
    ankleY,
    0,
  ];

  const headCenterY =
    neck[1] +
    dimensions.neckLength +
    dimensions.headRadius;

  const armRadius =
    0.064 * heightScale * thickness;

  const forearmRadius =
    0.055 * heightScale * thickness;

  const thighRadius =
    0.095 * heightScale * thickness;

  const lowerLegRadius =
    0.076 * heightScale * thickness;

  const torsoRadius =
    0.125 * heightScale * thickness;

  return (
    <group
      position={position}
      rotation={rotation}
      userData={{
        role,
        profile: {
          heightCm,
          weightKg,
        },
        dimensions,
        masses,
      }}
    >
      <mesh
        position={[0, headCenterY, 0]}
        castShadow
        receiveShadow
      >
        <sphereGeometry
          args={[
            dimensions.headRadius * thickness,
            24,
            24,
          ]}
        />
        <meshStandardMaterial
          color={color}
          roughness={0.65}
        />
      </mesh>

      <Link
        start={neck}
        end={[
          0,
          neck[1] + dimensions.neckLength,
          0,
        ]}
        radius={
          0.07 *
          heightScale *
          thickness
        }
      />

      <Link
        start={pelvis}
        end={lowerSpine}
        radius={torsoRadius * 0.86}
      />

      <Link
        start={lowerSpine}
        end={upperSpine}
        radius={torsoRadius}
      />

      <Link
        start={upperSpine}
        end={neck}
        radius={torsoRadius * 0.74}
      />

      <Joint
        position={lowerSpine}
        radius={torsoRadius * 0.92}
      />

      <Joint
        position={upperSpine}
        radius={torsoRadius * 1.08}
      />

      <mesh
        position={pelvis}
        castShadow
        receiveShadow
      >
        <boxGeometry
          args={[
            dimensions.hipWidth,
            dimensions.pelvisHeight,
            0.2 * heightScale * thickness,
          ]}
        />
        <meshStandardMaterial
          color={color}
          roughness={0.7}
        />
      </mesh>

      <Link
        start={upperSpine}
        end={leftShoulder}
        radius={armRadius * 1.08}
      />

      <Link
        start={leftShoulder}
        end={leftElbow}
        radius={armRadius}
      />

      <Link
        start={leftElbow}
        end={leftWrist}
        radius={forearmRadius}
      />

      <Link
        start={leftWrist}
        end={leftHand}
        radius={forearmRadius * 0.82}
      />

      <Joint
        position={leftShoulder}
        radius={armRadius * 1.28}
      />

      <Joint
        position={leftElbow}
        radius={armRadius * 1.05}
      />

      <Joint
        position={leftWrist}
        radius={forearmRadius}
      />

      <Joint
        position={leftHand}
        radius={forearmRadius * 1.2}
      />

      <Link
        start={upperSpine}
        end={rightShoulder}
        radius={armRadius * 1.08}
      />

      <Link
        start={rightShoulder}
        end={rightElbow}
        radius={armRadius}
      />

      <Link
        start={rightElbow}
        end={rightWrist}
        radius={forearmRadius}
      />

      <Link
        start={rightWrist}
        end={rightHand}
        radius={forearmRadius * 0.82}
      />

      <Joint
        position={rightShoulder}
        radius={armRadius * 1.28}
      />

      <Joint
        position={rightElbow}
        radius={armRadius * 1.05}
      />

      <Joint
        position={rightWrist}
        radius={forearmRadius}
      />

      <Joint
        position={rightHand}
        radius={forearmRadius * 1.2}
      />

      <Link
        start={leftHip}
        end={leftKnee}
        radius={thighRadius}
      />

      <Link
        start={leftKnee}
        end={leftAnkle}
        radius={lowerLegRadius}
      />

      <Joint
        position={leftHip}
        radius={thighRadius * 1.12}
      />

      <Joint
        position={leftKnee}
        radius={thighRadius * 0.92}
      />

      <Joint
        position={leftAnkle}
        radius={lowerLegRadius * 0.88}
      />

      <Link
        start={rightHip}
        end={rightKnee}
        radius={thighRadius}
      />

      <Link
        start={rightKnee}
        end={rightAnkle}
        radius={lowerLegRadius}
      />

      <Joint
        position={rightHip}
        radius={thighRadius * 1.12}
      />

      <Joint
        position={rightKnee}
        radius={thighRadius * 0.92}
      />

      <Joint
        position={rightAnkle}
        radius={lowerLegRadius * 0.88}
      />

      <mesh
        position={[
          leftAnkle[0],
          footHeight / 2,
          dimensions.footLength * 0.24,
        ]}
        castShadow
        receiveShadow
      >
        <boxGeometry
          args={[
            dimensions.footWidth,
            footHeight,
            dimensions.footLength,
          ]}
        />
        <meshStandardMaterial
          color={color}
          roughness={0.75}
        />
      </mesh>

      <mesh
        position={[
          rightAnkle[0],
          footHeight / 2,
          dimensions.footLength * 0.24,
        ]}
        castShadow
        receiveShadow
      >
        <boxGeometry
          args={[
            dimensions.footWidth,
            footHeight,
            dimensions.footLength,
          ]}
        />
        <meshStandardMaterial
          color={color}
          roughness={0.75}
        />
      </mesh>
    </group>
  );
}

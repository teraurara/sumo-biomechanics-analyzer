import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import DraggableArm from "./DraggableArm";
import {
  createDefaultWrestlerPose,
  type Point3D as PosePoint3D,
  type WrestlerPose,
} from "../models/wrestlerPose";
import { getJointDefinition } from "../models/jointLimits";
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
  name: string;
  position: Point3D;
  radius: number;
  selectedJoint: string | null;
  onSelect: (jointName: string) => void;
  color?: string;
}

interface WrestlerProps {
  position?: Point3D;
  rotation?: Point3D;
  heightCm?: number;
  weightKg?: number;
  color?: string;
  role?: "subject" | "object";
  jointEditEnabled?: boolean;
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
  name,
  position,
  radius,
  selectedJoint,
  onSelect,
  color = "#ffffff",
}: JointProps) {
  const isSelected = selectedJoint === name;

  return (
    <mesh
      position={position}
      castShadow
      receiveShadow
      scale={isSelected ? 1.18 : 1}
      onPointerDown={(event) => {
        event.stopPropagation();
        onSelect(name);
      }}
      onPointerEnter={(event) => {
        event.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerLeave={() => {
        document.body.style.cursor = "default";
      }}
    >
      <sphereGeometry args={[radius, 20, 20]} />

      <meshStandardMaterial
        color={isSelected ? "#ff8c00" : color}
        emissive={isSelected ? "#7a2f00" : "#000000"}
        emissiveIntensity={isSelected ? 0.45 : 0}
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
  jointEditEnabled = false,
}: WrestlerProps) {
  const dimensions = createBodyDimensions({
    heightCm,
    weightKg,
  });

  const masses = createMassDistribution({
    heightCm,
    weightKg,
  });

  const [selectedJoint, setSelectedJoint] =
    useState<string | null>(null);

  const selectJoint = (jointName: string) => {
    setSelectedJoint(jointName);

    const definition =
      getJointDefinition(jointName);

    if (!definition) {
      console.log(
        `[${role}] selected joint: ${jointName}`,
      );

      return;
    }

    console.log(
      `[${role}] selected joint`,
      {
        id: definition.id,
        label: definition.label,
        type: definition.type,
        limits: definition.limits,
      },
    );
  };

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


  const initialPose = useMemo(
    () =>
      createDefaultWrestlerPose({
        leftWristTarget: [
          leftShoulder[0] -
            dimensions.upperArmLength *
              0.62,
          leftShoulder[1] -
            dimensions.upperArmLength *
              0.72 -
            dimensions.forearmLength *
              0.82,
          leftShoulder[2] + 0.04,
        ],
        rightWristTarget: [
          rightShoulder[0] +
            dimensions.upperArmLength *
              0.62,
          rightShoulder[1] -
            dimensions.upperArmLength *
              0.72 -
            dimensions.forearmLength *
              0.82,
          rightShoulder[2] + 0.04,
        ],
        leftFootTarget: [
          leftAnkle[0],
          0,
          dimensions.footLength * 0.24,
        ],
        rightFootTarget: [
          rightAnkle[0],
          0,
          dimensions.footLength * 0.24,
        ],
      }),
    [
      leftShoulder[0],
      leftShoulder[1],
      leftShoulder[2],
      rightShoulder[0],
      rightShoulder[1],
      rightShoulder[2],
      leftAnkle[0],
      rightAnkle[0],
      dimensions.upperArmLength,
      dimensions.forearmLength,
      dimensions.footLength,
    ],
  );

  const [pose, setPose] =
    useState<WrestlerPose>(
      initialPose,
    );

  useEffect(() => {
    setPose(initialPose);
  }, [
    heightCm,
    weightKg,
  ]);

  const updateWristTarget = (
    side: "left" | "right",
    target: PosePoint3D,
  ) => {
    setPose((currentPose) => {
      if (side === "left") {
        return {
          ...currentPose,
          leftArm: {
            ...currentPose.leftArm,
            wristTarget: [...target],
          },
        };
      }

      return {
        ...currentPose,
        rightArm: {
          ...currentPose.rightArm,
          wristTarget: [...target],
        },
      };
    });
  };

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
        name="lowerSpine"
        selectedJoint={selectedJoint}
        onSelect={selectJoint}
        position={lowerSpine}
        radius={torsoRadius * 0.92}
      />

      <Joint
        name="upperSpine"
        selectedJoint={selectedJoint}
        onSelect={selectJoint}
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

      <DraggableArm
        role={role}
        jointEditEnabled={jointEditEnabled}
        side="left"
        shoulder={leftShoulder}
        upperArmLength={
          dimensions.upperArmLength
        }
        forearmLength={
          dimensions.forearmLength
        }
        handLength={
          dimensions.handLength
        }
        upperArmRadius={armRadius}
        forearmRadius={forearmRadius}
        color={color}
        selectedJoint={selectedJoint}
        onSelect={selectJoint}
        wristTarget={
          pose.leftArm.wristTarget
        }
        onWristTargetChange={(target) =>
          updateWristTarget(
            "left",
            target,
          )
        }
      />

      <DraggableArm
        role={role}
        jointEditEnabled={jointEditEnabled}
        side="right"
        shoulder={rightShoulder}
        upperArmLength={
          dimensions.upperArmLength
        }
        forearmLength={
          dimensions.forearmLength
        }
        handLength={
          dimensions.handLength
        }
        upperArmRadius={armRadius}
        forearmRadius={forearmRadius}
        color={color}
        selectedJoint={selectedJoint}
        onSelect={selectJoint}
        wristTarget={
          pose.rightArm.wristTarget
        }
        onWristTargetChange={(target) =>
          updateWristTarget(
            "right",
            target,
          )
        }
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
        name="leftHip"
        selectedJoint={selectedJoint}
        onSelect={selectJoint}
        position={leftHip}
        radius={thighRadius * 1.12}
      />

      <Joint
        name="leftKnee"
        selectedJoint={selectedJoint}
        onSelect={selectJoint}
        position={leftKnee}
        radius={thighRadius * 0.92}
      />

      <Joint
        name="leftAnkle"
        selectedJoint={selectedJoint}
        onSelect={selectJoint}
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
        name="rightHip"
        selectedJoint={selectedJoint}
        onSelect={selectJoint}
        position={rightHip}
        radius={thighRadius * 1.12}
      />

      <Joint
        name="rightKnee"
        selectedJoint={selectedJoint}
        onSelect={selectJoint}
        position={rightKnee}
        radius={thighRadius * 0.92}
      />

      <Joint
        name="rightAnkle"
        selectedJoint={selectedJoint}
        onSelect={selectJoint}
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

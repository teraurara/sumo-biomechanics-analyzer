import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import ArticulatedArm from "./ArticulatedArm";
import ArticulatedLeg from "./ArticulatedLeg";
import SpineControl from "./SpineControl";
import NeckControl from "./NeckControl";
import {
  createDefaultWrestlerPose,
  type ArmPose,
  type LegPose,
  type Rotation3D,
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
      leftAnkle[0],
      rightAnkle[0],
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

  const updateNeckRotation = (
    rotationValue: Rotation3D,
  ) => {
    setPose((currentPose) => ({
      ...currentPose,
      spine: {
        ...currentPose.spine,
        neckRotation:
          rotationValue,
      },
    }));
  };

  const updateSpinePose = (
    segment:
      "lower" | "upper",
    rotationValue: Rotation3D,
  ) => {
    setPose((currentPose) => ({
      ...currentPose,
      spine: {
        ...currentPose.spine,
        lowerRotation:
          segment === "lower"
            ? rotationValue
            : currentPose.spine
                .lowerRotation,
        upperRotation:
          segment === "upper"
            ? rotationValue
            : currentPose.spine
                .upperRotation,
      },
    }));
  };

  const updateArmPose = (
    side: "left" | "right",
    armPose: ArmPose,
  ) => {
    setPose((currentPose) => {
      if (side === "left") {
        return {
          ...currentPose,
          leftArm: armPose,
        };
      }

      return {
        ...currentPose,
        rightArm: armPose,
      };
    });
  };

  const updateLegPose = (
    side: "left" | "right",
    legPose: LegPose,
  ) => {
    setPose((currentPose) => {
      if (side === "left") {
        return {
          ...currentPose,
          leftLeg: legPose,
        };
      }

      return {
        ...currentPose,
        rightLeg: legPose,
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

      <group position={pelvis}>
        <SpineControl
          name="lowerSpine"
          length={
            lowerSpine[1] -
            pelvis[1]
          }
          radius={torsoRadius * 0.86}
          color={color}
          selectedJoint={selectedJoint}
          jointEditEnabled={
            jointEditEnabled
          }
          role={role}
          rotation={
            pose.spine.lowerRotation
          }
          onSelect={selectJoint}
          onRotationChange={(
            rotationValue
          ) =>
            updateSpinePose(
              "lower",
              rotationValue,
            )
          }
        >
          <SpineControl
            name="upperSpine"
            length={
              upperSpine[1] -
              lowerSpine[1]
            }
            radius={torsoRadius}
            color={color}
            selectedJoint={
              selectedJoint
            }
            jointEditEnabled={
              jointEditEnabled
            }
            role={role}
            rotation={
              pose.spine.upperRotation
            }
            onSelect={selectJoint}
            onRotationChange={(
              rotationValue
            ) =>
              updateSpinePose(
                "upper",
                rotationValue,
              )
            }
          >
            <mesh
              position={[
                0,
                (
                  neck[1] -
                  upperSpine[1]
                ) / 2,
                0,
              ]}
              castShadow
              receiveShadow
            >
              <cylinderGeometry
                args={[
                  torsoRadius * 0.74,
                  torsoRadius * 0.74,
                  neck[1] -
                    upperSpine[1],
                  20,
                ]}
              />

              <meshStandardMaterial
                color={color}
                roughness={0.7}
              />
            </mesh>

            <group
              position={[
                0,
                neck[1] -
                  upperSpine[1],
                0,
              ]}
            >
              <NeckControl
                length={
                  dimensions.neckLength
                }
                radius={
                  0.07 *
                  heightScale *
                  thickness
                }
                headRadius={
                  dimensions.headRadius *
                  thickness
                }
                color={color}
                selectedJoint={
                  selectedJoint
                }
                jointEditEnabled={
                  jointEditEnabled
                }
                role={role}
                rotation={
                  pose.spine.neckRotation
                }
                onSelect={selectJoint}
                onRotationChange={
                  updateNeckRotation
                }
              />
            </group>
          </SpineControl>
        </SpineControl>
      </group>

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

      <ArticulatedArm
        role={role}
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
        jointEditEnabled={
          jointEditEnabled
        }
        pose={pose.leftArm}
        onSelect={selectJoint}
        onPoseChange={(armPose) =>
          updateArmPose(
            "left",
            armPose,
          )
        }
      />

      <ArticulatedArm
        role={role}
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
        jointEditEnabled={
          jointEditEnabled
        }
        pose={pose.rightArm}
        onSelect={selectJoint}
        onPoseChange={(armPose) =>
          updateArmPose(
            "right",
            armPose,
          )
        }
      />

      <ArticulatedLeg
        role={role}
        side="left"
        hip={leftHip}
        thighLength={
          dimensions.thighLength
        }
        lowerLegLength={
          dimensions.lowerLegLength
        }
        footLength={
          dimensions.footLength
        }
        footWidth={
          dimensions.footWidth
        }
        footHeight={footHeight}
        thighRadius={thighRadius}
        lowerLegRadius={
          lowerLegRadius
        }
        color={color}
        selectedJoint={selectedJoint}
        jointEditEnabled={
          jointEditEnabled
        }
        pose={pose.leftLeg}
        onSelect={selectJoint}
        onPoseChange={(legPose) =>
          updateLegPose(
            "left",
            legPose,
          )
        }
      />

      <ArticulatedLeg
        role={role}
        side="right"
        hip={rightHip}
        thighLength={
          dimensions.thighLength
        }
        lowerLegLength={
          dimensions.lowerLegLength
        }
        footLength={
          dimensions.footLength
        }
        footWidth={
          dimensions.footWidth
        }
        footHeight={footHeight}
        thighRadius={thighRadius}
        lowerLegRadius={
          lowerLegRadius
        }
        color={color}
        selectedJoint={selectedJoint}
        jointEditEnabled={
          jointEditEnabled
        }
        pose={pose.rightLeg}
        onSelect={selectJoint}
        onPoseChange={(legPose) =>
          updateLegPose(
            "right",
            legPose,
          )
        }
      />
    </group>
  );
}

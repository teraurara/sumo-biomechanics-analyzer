import { useEffect, useMemo, useState } from "react";
import ArticulatedArm from "./ArticulatedArm";
import GroundedLeg from "./GroundedLeg";
import SpineControl from "./SpineControl";
import NeckControl from "./NeckControl";
import {
  createDefaultWrestlerPose,
  type ArmPose,
  type Rotation3D,
  type WrestlerPose,
} from "../models/wrestlerPose";
import { getJointDefinition } from "../models/jointLimits";
import {
  createBodyDimensions,
  createMassDistribution,
} from "../models/bodyModel";

type Point3D = [number, number, number];

interface WrestlerProps {
  position?: Point3D;
  rotation?: Point3D;
  heightCm?: number;
  weightKg?: number;
  color?: string;
  role?: "subject" | "object";
  jointEditEnabled?: boolean;
  pelvisHeightOffset?: number;
  pelvisLateralOffset?: number;
  lowerSpineSideBend?: number;
  upperSpineSideBend?: number;
}

export default function Wrestler({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  heightCm = 180,
  weightKg = 120,
  color = "#ffffff",
  role = "object",
  jointEditEnabled = false,
  pelvisHeightOffset = 0,
  pelvisLateralOffset = 0,
  lowerSpineSideBend = 0,
  upperSpineSideBend = 0,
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


  const lowerSpineSelected =
    selectedJoint === "lowerSpine";

  const upperSpineSelected =
    selectedJoint === "upperSpine";

  const lowerBodyChainColor =
    lowerSpineSelected
      ? "#ffd84d"
      : color;

  const upperBodyChainColor =
    lowerSpineSelected ||
    upperSpineSelected
      ? "#ffd84d"
      : color;

  const pelvisOffset: Point3D = [
    pelvisLateralOffset,
    pelvisHeightOffset,
    0,
  ];

  const movedPelvis: Point3D = [
    pelvis[0] +
      pelvisOffset[0],
    pelvis[1] +
      pelvisOffset[1],
    pelvis[2] +
      pelvisOffset[2],
  ];

  const movedLeftHip: Point3D = [
    leftHip[0] +
      pelvisOffset[0],
    leftHip[1] +
      pelvisOffset[1],
    leftHip[2] +
      pelvisOffset[2],
  ];

  const movedRightHip: Point3D = [
    rightHip[0] +
      pelvisOffset[0],
    rightHip[1] +
      pelvisOffset[1],
    rightHip[2] +
      pelvisOffset[2],
  ];

  const leftFootAnchor: Point3D = [
    leftAnkle[0],
    0,
    0,
  ];

  const rightFootAnchor: Point3D = [
    rightAnkle[0],
    0,
    0,
  ];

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
      <group position={movedPelvis}>
        <SpineControl
          name="lowerSpine"
          length={
            lowerSpine[1] -
            pelvis[1]
          }
          radius={torsoRadius * 0.86}
          color={lowerBodyChainColor}
          selectedJoint={selectedJoint}
          jointEditEnabled={
            jointEditEnabled
          }
          role={role}
          rotation={[
            pose.spine
              .lowerRotation[0],
            pose.spine
              .lowerRotation[1],
            pose.spine
              .lowerRotation[2] +
              lowerSpineSideBend,
          ]}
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
            color={upperBodyChainColor}
            selectedJoint={
              selectedJoint
            }
            jointEditEnabled={
              jointEditEnabled
            }
            role={role}
            rotation={[
              pose.spine
                .upperRotation[0],
              pose.spine
                .upperRotation[1],
              pose.spine
                .upperRotation[2] +
                upperSpineSideBend,
            ]}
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

      <ArticulatedArm
        role={role}
        side="left"
        shoulder={[
          -shoulderHalfWidth,
          0,
          0,
        ]}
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
        color={upperBodyChainColor}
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
        shoulder={[
          shoulderHalfWidth,
          0,
          0,
        ]}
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
        color={upperBodyChainColor}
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
                color={upperBodyChainColor}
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
        position={movedPelvis}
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



      <GroundedLeg
        hip={movedLeftHip}
        footAnchor={
          leftFootAnchor
        }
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
        color="#70d8e8"
        side="left"
      />

      <GroundedLeg
        hip={movedRightHip}
        footAnchor={
          rightFootAnchor
        }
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
        color="#70d8e8"
        side="right"
      />
    </group>
  );
}

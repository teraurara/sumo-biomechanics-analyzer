import {
  useRef,
  useState,
} from "react";

import type {
  ThreeEvent,
} from "@react-three/fiber";

import {
  clampJointAngle,
  isAtJointLimit,
  type RotationAxis,
} from "../models/jointLimits";

import {
  degreesToRadians,
  type ArmPose,
  type Point3D,
  type Rotation3D,
} from "../models/wrestlerPose";

interface ArticulatedArmProps {
  role: "subject" | "object";
  side: "left" | "right";
  shoulder: Point3D;
  upperArmLength: number;
  forearmLength: number;
  handLength: number;
  upperArmRadius: number;
  forearmRadius: number;
  color: string;
  selectedJoint: string | null;
  jointEditEnabled: boolean;
  rotationAxis: RotationAxis;
  pose: ArmPose;
  onSelect: (
    jointName: string,
  ) => void;
  onPoseChange: (
    pose: ArmPose,
  ) => void;
}

interface SelectableJointProps {
  name: string;
  radius: number;
  selectedJoint: string | null;
  color: string;
  onSelect: (
    jointName: string,
  ) => void;
}

function SelectableJoint({
  name,
  radius,
  selectedJoint,
  color,
  onSelect,
}: SelectableJointProps) {
  const selected =
    selectedJoint === name;

  return (
    <mesh
      scale={selected ? 1.22 : 1}
      castShadow
      receiveShadow
      onPointerDown={(event) => {
        event.stopPropagation();
        onSelect(name);
      }}
      onPointerEnter={(event) => {
        event.stopPropagation();
        document.body.style.cursor =
          "pointer";
      }}
      onPointerLeave={() => {
        document.body.style.cursor =
          "default";
      }}
    >
      <sphereGeometry
        args={[
          radius,
          24,
          24,
        ]}
      />

      <meshStandardMaterial
        color={
          selected
            ? "#ff8c00"
            : color
        }
        emissive={
          selected
            ? "#7a2f00"
            : "#000000"
        }
        emissiveIntensity={
          selected ? 0.5 : 0
        }
        roughness={0.65}
      />
    </mesh>
  );
}

function updateRotation(
  rotation: Rotation3D,
  axis: RotationAxis,
  value: number,
): Rotation3D {
  const next: Rotation3D = [
    rotation[0],
    rotation[1],
    rotation[2],
  ];

  if (axis === "x") {
    next[0] = value;
  }

  if (axis === "y") {
    next[1] = value;
  }

  if (axis === "z") {
    next[2] = value;
  }

  return next;
}

function readRotation(
  rotation: Rotation3D,
  axis: RotationAxis,
): number {
  if (axis === "x") {
    return rotation[0];
  }

  if (axis === "y") {
    return rotation[1];
  }

  return rotation[2];
}

export default function ArticulatedArm({
  role,
  side,
  shoulder,
  upperArmLength,
  forearmLength,
  handLength,
  upperArmRadius,
  forearmRadius,
  color,
  selectedJoint,
  jointEditEnabled,
  rotationAxis,
  pose,
  onSelect,
  onPoseChange,
}: ArticulatedArmProps) {
  const shoulderName =
    `${side}Shoulder`;

  const elbowName =
    `${side}Elbow`;

  const wristName =
    `${side}Wrist`;

  const handName =
    `${side}Hand`;

  const [dragging, setDragging] =
    useState(false);

  const previousPointer =
    useRef({
      x: 0,
      y: 0,
    });

  const selectedIsShoulder =
    selectedJoint === shoulderName;

  const selectedIsElbow =
    selectedJoint === elbowName;

  const selectedIsWrist =
    selectedJoint === wristName;

  const editable =
    role === "subject" &&
    jointEditEnabled &&
    (
      selectedIsShoulder ||
      selectedIsElbow ||
      selectedIsWrist
    );

  const jointAtLimit =
    selectedIsShoulder
      ? isAtJointLimit(
          shoulderName,
          rotationAxis,
          readRotation(
            pose.shoulderRotation,
            rotationAxis,
          ),
        )
      : selectedIsElbow
        ? isAtJointLimit(
            elbowName,
            "x",
            pose.elbowRotation[0],
          )
        : selectedIsWrist
          ? isAtJointLimit(
              wristName,
              rotationAxis,
              readRotation(
                pose.wristRotation,
                rotationAxis,
              ),
            )
          : false;

  const movingColor =
    jointAtLimit
      ? "#ff3030"
      : "#ffd84d";

  const upperArmColor =
    selectedIsShoulder
      ? movingColor
      : color;

  const forearmColor =
    selectedIsShoulder ||
    selectedIsElbow
      ? movingColor
      : color;

  const handColor =
    selectedIsShoulder ||
    selectedIsElbow ||
    selectedIsWrist
      ? movingColor
      : color;

  const elbowAxisColor =
    selectedIsElbow
      ? "#ff37c7"
      : "#80326e";

  const handlePointerDown = (
    event: ThreeEvent<PointerEvent>,
  ) => {
    if (!editable) {
      return;
    }

    event.stopPropagation();

    setDragging(true);

    previousPointer.current = {
      x: event.nativeEvent.clientX,
      y: event.nativeEvent.clientY,
    };

    document.body.style.cursor =
      "grabbing";

    const target =
      event.target as Element;

    target.setPointerCapture?.(
      event.pointerId,
    );
  };

  const handlePointerMove = (
    event: ThreeEvent<PointerEvent>,
  ) => {
    if (!editable || !dragging) {
      return;
    }

    event.stopPropagation();

    const currentX =
      event.nativeEvent.clientX;

    const currentY =
      event.nativeEvent.clientY;

    const deltaX =
      currentX -
      previousPointer.current.x;

    const deltaY =
      currentY -
      previousPointer.current.y;

    previousPointer.current = {
      x: currentX,
      y: currentY,
    };

    const deltaAngle =
      (
        deltaX -
        deltaY
      ) * 0.35;

    if (selectedIsShoulder) {
      const currentAngle =
        readRotation(
          pose.shoulderRotation,
          rotationAxis,
        );

      const nextAngle =
        clampJointAngle(
          shoulderName,
          rotationAxis,
          currentAngle +
            deltaAngle,
        );

      onPoseChange({
        ...pose,
        shoulderRotation:
          updateRotation(
            pose.shoulderRotation,
            rotationAxis,
            nextAngle,
          ),
      });

      return;
    }

    if (selectedIsElbow) {
      const nextAngle =
        clampJointAngle(
          elbowName,
          "x",
          pose.elbowRotation[0] +
            deltaAngle,
        );

      onPoseChange({
        ...pose,
        elbowRotation: [
          nextAngle,
          0,
          0,
        ],
      });

      return;
    }

    if (selectedIsWrist) {
      const currentAngle =
        readRotation(
          pose.wristRotation,
          rotationAxis,
        );

      const nextAngle =
        clampJointAngle(
          wristName,
          rotationAxis,
          currentAngle +
            deltaAngle,
        );

      onPoseChange({
        ...pose,
        wristRotation:
          updateRotation(
            pose.wristRotation,
            rotationAxis,
            nextAngle,
          ),
      });
    }
  };

  const handlePointerUp = (
    event: ThreeEvent<PointerEvent>,
  ) => {
    if (!dragging) {
      return;
    }

    event.stopPropagation();

    setDragging(false);

    document.body.style.cursor =
      "grab";

    const target =
      event.target as Element;

    target.releasePointerCapture?.(
      event.pointerId,
    );
  };

  const dragHandlers = {
    onPointerDown:
      handlePointerDown,
    onPointerMove:
      handlePointerMove,
    onPointerUp:
      handlePointerUp,
  };

  const shoulderRadians =
    degreesToRadians(
      pose.shoulderRotation,
    );

  const elbowRadians =
    degreesToRadians(
      pose.elbowRotation,
    );

  const wristRadians =
    degreesToRadians(
      pose.wristRotation,
    );

  return (
    <group position={shoulder}>
      <SelectableJoint
        name={shoulderName}
        radius={
          upperArmRadius * 1.28
        }
        selectedJoint={selectedJoint}
        color={color}
        onSelect={onSelect}
      />

      <group
        rotation={shoulderRadians}
      >
        <mesh
          position={[
            0,
            -upperArmLength / 2,
            0,
          ]}
          castShadow
          receiveShadow
          {...dragHandlers}
        >
          <cylinderGeometry
            args={[
              upperArmRadius,
              upperArmRadius,
              upperArmLength,
              20,
            ]}
          />

          <meshStandardMaterial
            color={upperArmColor}
            roughness={0.7}
          />
        </mesh>

        <group
          position={[
            0,
            -upperArmLength,
            0,
          ]}
        >
          <SelectableJoint
            name={elbowName}
            radius={
              upperArmRadius * 1.05
            }
            selectedJoint={
              selectedJoint
            }
            color={color}
            onSelect={onSelect}
          />

          <mesh
            rotation={[
              0,
              0,
              Math.PI / 2,
            ]}
          >
            <cylinderGeometry
              args={[
                upperArmRadius * 0.22,
                upperArmRadius * 0.22,
                upperArmRadius * 3,
                12,
              ]}
            />

            <meshStandardMaterial
              color={elbowAxisColor}
              emissive={
                selectedIsElbow
                  ? "#6f004e"
                  : "#000000"
              }
              emissiveIntensity={
                selectedIsElbow
                  ? 0.5
                  : 0
              }
            />
          </mesh>

          <group
            rotation={elbowRadians}
          >
            <mesh
              position={[
                0,
                -forearmLength / 2,
                0,
              ]}
              castShadow
              receiveShadow
              {...dragHandlers}
            >
              <cylinderGeometry
                args={[
                  forearmRadius,
                  forearmRadius,
                  forearmLength,
                  20,
                ]}
              />

              <meshStandardMaterial
                color={forearmColor}
                roughness={0.7}
              />
            </mesh>

            <group
              position={[
                0,
                -forearmLength,
                0,
              ]}
            >
              <SelectableJoint
                name={wristName}
                radius={forearmRadius}
                selectedJoint={
                  selectedJoint
                }
                color={color}
                onSelect={onSelect}
              />

              <group
                rotation={wristRadians}
              >
                <mesh
                  position={[
                    0,
                    -handLength / 2,
                    0,
                  ]}
                  castShadow
                  receiveShadow
                  {...dragHandlers}
                >
                  <boxGeometry
                    args={[
                      forearmRadius * 1.8,
                      handLength,
                      forearmRadius * 1.25,
                    ]}
                  />

                  <meshStandardMaterial
                    color={handColor}
                    roughness={0.72}
                  />
                </mesh>

                <mesh
                  position={[
                    0,
                    -handLength,
                    0,
                  ]}
                  castShadow
                  receiveShadow
                  onPointerDown={(
                    event
                  ) => {
                    event.stopPropagation();
                    onSelect(handName);
                  }}
                >
                  <sphereGeometry
                    args={[
                      forearmRadius * 0.95,
                      20,
                      20,
                    ]}
                  />

                  <meshStandardMaterial
                    color={handColor}
                    roughness={0.7}
                  />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

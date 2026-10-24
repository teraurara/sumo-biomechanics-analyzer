import {
  useRef,
  useState,
} from "react";

import type {
  ThreeEvent,
} from "@react-three/fiber";

import {
  clampJointAngle,
} from "../models/jointLimits";

import {
  degreesToRadians,
  type LegPose,
  type Point3D,
  type Rotation3D,
} from "../models/wrestlerPose";

interface ArticulatedLegProps {
  role: "subject" | "object";
  side: "left" | "right";
  hip: Point3D;
  thighLength: number;
  lowerLegLength: number;
  footLength: number;
  footWidth: number;
  footHeight: number;
  thighRadius: number;
  lowerLegRadius: number;
  color: string;
  selectedJoint: string | null;
  jointEditEnabled: boolean;
  pose: LegPose;
  onSelect: (
    jointName: string,
  ) => void;
  onPoseChange: (
    pose: LegPose,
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

function normalizeAngle(
  value: number,
): number {
  return (
    (
      value % 360
    ) + 360
  ) % 360;
}

function rotateBallJoint(
  rotation: Rotation3D,
  jointName: string,
  deltaX: number,
  deltaY: number,
): Rotation3D {
  const sensitivity = 0.35;

  const nextX = clampJointAngle(
    jointName,
    "x",
    normalizeAngle(
      rotation[0] -
        deltaY * sensitivity,
    ),
  );

  const nextY = clampJointAngle(
    jointName,
    "y",
    normalizeAngle(
      rotation[1] +
        deltaX * sensitivity,
    ),
  );

  const nextZ = clampJointAngle(
    jointName,
    "z",
    normalizeAngle(
      rotation[2] +
        (
          deltaX -
          deltaY
        ) * 0.1,
    ),
  );

  return [
    nextX,
    nextY,
    nextZ,
  ];
}

function rotateHingeJoint(
  rotation: Rotation3D,
  jointName: string,
  deltaX: number,
  deltaY: number,
): Rotation3D {
  const nextX = clampJointAngle(
    jointName,
    "x",
    normalizeAngle(
      rotation[0] +
        (
          deltaX -
          deltaY
        ) * 0.35,
    ),
  );

  return [
    nextX,
    rotation[1],
    rotation[2],
  ];
}

export default function ArticulatedLeg({
  role,
  side,
  hip,
  thighLength,
  lowerLegLength,
  footLength,
  footWidth,
  footHeight,
  thighRadius,
  lowerLegRadius,
  color,
  selectedJoint,
  jointEditEnabled,
  pose,
  onSelect,
  onPoseChange,
}: ArticulatedLegProps) {
  const hipName =
    `${side}Hip`;

  const kneeName =
    `${side}Knee`;

  const ankleName =
    `${side}Ankle`;

  const [dragging, setDragging] =
    useState(false);

  const previousPointer =
    useRef({
      x: 0,
      y: 0,
    });

  const selectedIsHip =
    selectedJoint === hipName;

  const selectedIsKnee =
    selectedJoint === kneeName;

  const selectedIsAnkle =
    selectedJoint === ankleName;

  const editable =
    role === "subject" &&
    jointEditEnabled &&
    (
      selectedIsHip ||
      selectedIsKnee ||
      selectedIsAnkle
    );

  const atLimit = false;

  const movingColor =
    atLimit
      ? "#ff3030"
      : "#ffd84d";

  const thighColor =
    selectedIsHip
      ? movingColor
      : color;

  const lowerLegColor =
    selectedIsHip ||
    selectedIsKnee
      ? movingColor
      : color;

  const footColor =
    selectedIsHip ||
    selectedIsKnee ||
    selectedIsAnkle
      ? movingColor
      : color;

  const kneeAxisColor =
    selectedIsKnee
      ? "#00e5ff"
      : "#236d78";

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

    if (selectedIsHip) {
      onPoseChange({
        ...pose,
        hipRotation:
          rotateBallJoint(
            pose.hipRotation,
            hipName,
            deltaX,
            deltaY,
          ),
        grounded: false,
      });

      return;
    }

    if (selectedIsKnee) {
      onPoseChange({
        ...pose,
        kneeRotation:
          rotateHingeJoint(
            pose.kneeRotation,
            kneeName,
            deltaX,
            deltaY,
          ),
        grounded: false,
      });

      return;
    }

    if (selectedIsAnkle) {
      onPoseChange({
        ...pose,
        ankleRotation:
          rotateBallJoint(
            pose.ankleRotation,
            ankleName,
            deltaX,
            deltaY,
          ),
        grounded: false,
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

  const hipRadians =
    degreesToRadians(
      pose.hipRotation,
    );

  const kneeRadians =
    degreesToRadians(
      pose.kneeRotation,
    );

  const ankleRadians =
    degreesToRadians(
      pose.ankleRotation,
    );

  return (
    <group position={hip}>
      <SelectableJoint
        name={hipName}
        radius={
          thighRadius * 1.12
        }
        selectedJoint={selectedJoint}
        color={color}
        onSelect={onSelect}
      />

      <group rotation={hipRadians}>
        <mesh
          position={[
            0,
            -thighLength / 2,
            0,
          ]}
          castShadow
          receiveShadow
          {...dragHandlers}
        >
          <cylinderGeometry
            args={[
              thighRadius,
              thighRadius,
              thighLength,
              20,
            ]}
          />

          <meshStandardMaterial
            color={thighColor}
            roughness={0.7}
          />
        </mesh>

        <group
          position={[
            0,
            -thighLength,
            0,
          ]}
        >
          <SelectableJoint
            name={kneeName}
            radius={
              thighRadius * 0.92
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
                thighRadius * 0.2,
                thighRadius * 0.2,
                thighRadius * 3,
                12,
              ]}
            />

            <meshStandardMaterial
              color={kneeAxisColor}
              emissive={
                selectedIsKnee
                  ? "#005b67"
                  : "#000000"
              }
              emissiveIntensity={
                selectedIsKnee
                  ? 0.55
                  : 0
              }
            />
          </mesh>

          <group rotation={kneeRadians}>
            <mesh
              position={[
                0,
                -lowerLegLength / 2,
                0,
              ]}
              castShadow
              receiveShadow
              {...dragHandlers}
            >
              <cylinderGeometry
                args={[
                  lowerLegRadius,
                  lowerLegRadius,
                  lowerLegLength,
                  20,
                ]}
              />

              <meshStandardMaterial
                color={lowerLegColor}
                roughness={0.7}
              />
            </mesh>

            <group
              position={[
                0,
                -lowerLegLength,
                0,
              ]}
            >
              <SelectableJoint
                name={ankleName}
                radius={
                  lowerLegRadius * 0.88
                }
                selectedJoint={
                  selectedJoint
                }
                color={color}
                onSelect={onSelect}
              />

              <group
                rotation={ankleRadians}
              >
                <mesh
                  position={[
                    0,
                    -footHeight / 2,
                    footLength * 0.38,
                  ]}
                  castShadow
                  receiveShadow
                  {...dragHandlers}
                >
                  <boxGeometry
                    args={[
                      footWidth,
                      footHeight,
                      footLength,
                    ]}
                  />

                  <meshStandardMaterial
                    color={footColor}
                    roughness={0.75}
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

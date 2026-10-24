import {
  useRef,
  useState,
} from "react";

import type {
  ThreeEvent,
} from "@react-three/fiber";

import type {
  Rotation3D,
} from "../models/wrestlerPose";

interface NeckControlProps {
  length: number;
  radius: number;
  headRadius: number;
  color: string;
  selectedJoint: string | null;
  jointEditEnabled: boolean;
  role: "subject" | "object";
  rotation: Rotation3D;
  onSelect: (
    jointName: string,
  ) => void;
  onRotationChange: (
    rotation: Rotation3D,
  ) => void;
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

export default function NeckControl({
  length,
  radius,
  headRadius,
  color,
  selectedJoint,
  jointEditEnabled,
  role,
  rotation,
  onSelect,
  onRotationChange,
}: NeckControlProps) {
  const name = "neck";

  const selected =
    selectedJoint === name;

  const editable =
    role === "subject" &&
    jointEditEnabled &&
    selected;

  const [dragging, setDragging] =
    useState(false);

  const previousPointer =
    useRef({
      x: 0,
      y: 0,
    });

  const handlePointerDown = (
    event: ThreeEvent<PointerEvent>,
  ) => {
    event.stopPropagation();

    if (!selected) {
      onSelect(name);
      return;
    }

    if (!editable) {
      return;
    }

    setDragging(true);

    previousPointer.current = {
      x: event.nativeEvent.clientX,
      y: event.nativeEvent.clientY,
    };

    const target =
      event.target as Element;

    target.setPointerCapture?.(
      event.pointerId,
    );

    document.body.style.cursor =
      "grabbing";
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

    onRotationChange([
      normalizeAngle(
        rotation[0] +
          deltaY * 0.35,
      ),

      normalizeAngle(
        rotation[1] +
          deltaX * 0.35,
      ),

      rotation[2],
    ]);
  };

  const handlePointerUp = (
    event: ThreeEvent<PointerEvent>,
  ) => {
    if (!dragging) {
      return;
    }

    event.stopPropagation();

    setDragging(false);

    const target =
      event.target as Element;

    target.releasePointerCapture?.(
      event.pointerId,
    );

    document.body.style.cursor =
      "grab";
  };

  const dragHandlers = {
    onPointerDown:
      handlePointerDown,
    onPointerMove:
      handlePointerMove,
    onPointerUp:
      handlePointerUp,
  };

  const radians: Rotation3D = [
    rotation[0] * Math.PI / 180,
    rotation[1] * Math.PI / 180,
    rotation[2] * Math.PI / 180,
  ];

  const movingColor =
    selected
      ? "#ffd84d"
      : color;

  return (
    <group rotation={radians}>
      <mesh
        scale={selected ? 1.2 : 1}
        castShadow
        receiveShadow
        onPointerDown={(event) => {
          event.stopPropagation();
          onSelect(name);
        }}
        onPointerEnter={(event) => {
          event.stopPropagation();

          document.body.style.cursor =
            selected
              ? "grab"
              : "pointer";
        }}
        onPointerLeave={() => {
          if (!dragging) {
            document.body.style.cursor =
              "default";
          }
        }}
      >
        <sphereGeometry
          args={[
            radius * 1.18,
            20,
            20,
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
            selected ? 0.45 : 0
          }
          roughness={0.65}
        />
      </mesh>

      <mesh
        position={[
          0,
          length / 2,
          0,
        ]}
        castShadow
        receiveShadow
        {...dragHandlers}
      >
        <cylinderGeometry
          args={[
            radius,
            radius,
            length,
            20,
          ]}
        />

        <meshStandardMaterial
          color={movingColor}
          roughness={0.7}
        />
      </mesh>

      <mesh
        position={[
          0,
          length + headRadius,
          0,
        ]}
        castShadow
        receiveShadow
        {...dragHandlers}
      >
        <sphereGeometry
          args={[
            headRadius,
            24,
            24,
          ]}
        />

        <meshStandardMaterial
          color={movingColor}
          roughness={0.65}
        />
      </mesh>
    </group>
  );
}

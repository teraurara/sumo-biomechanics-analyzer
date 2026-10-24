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

interface SpineControlProps {
  name: "lowerSpine" | "upperSpine";
  length: number;
  radius: number;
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
  children?: React.ReactNode;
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

export default function SpineControl({
  name,
  length,
  radius,
  color,
  selectedJoint,
  jointEditEnabled,
  role,
  rotation,
  onSelect,
  onRotationChange,
  children,
}: SpineControlProps) {
  const selected =
    selectedJoint === name;

  const editable =
    role === "subject" &&
    jointEditEnabled &&
    selected;

  const [dragging, setDragging] =
    useState(false);

  const previousY =
    useRef(0);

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

    previousY.current =
      event.nativeEvent.clientY;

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

    const currentY =
      event.nativeEvent.clientY;

    const deltaY =
      currentY -
      previousY.current;

    previousY.current =
      currentY;

    /*
     * 上ドラッグで後屈、
     * 下ドラッグで前屈。
     *
     * 現在は0〜360度の自由回転期間。
     */
    const nextX =
      normalizeAngle(
        rotation[0] +
          deltaY * 0.35,
      );

    onRotationChange([
      nextX,
      rotation[1],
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

  return (
    <group
      rotation={[
        rotation[0] * Math.PI / 180,
        rotation[1] * Math.PI / 180,
        rotation[2] * Math.PI / 180,
      ]}
    >
      <mesh
        position={[
          0,
          length / 2,
          0,
        ]}
        castShadow
        receiveShadow
        onPointerDown={
          handlePointerDown
        }
        onPointerMove={
          handlePointerMove
        }
        onPointerUp={
          handlePointerUp
        }
        onPointerEnter={(
          event
        ) => {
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
        <cylinderGeometry
          args={[
            radius,
            radius,
            length,
            20,
          ]}
        />

        <meshStandardMaterial
          color={
            selected
              ? "#ffd84d"
              : color
          }
          emissive={
            selected
              ? "#604900"
              : "#000000"
          }
          emissiveIntensity={
            selected
              ? 0.35
              : 0
          }
          roughness={0.7}
        />
      </mesh>

      <mesh
        scale={selected ? 1.2 : 1}
        onPointerDown={(
          event
        ) => {
          event.stopPropagation();
          onSelect(name);
        }}
      >
        <sphereGeometry
          args={[
            radius * 1.08,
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
            selected
              ? 0.45
              : 0
          }
        />
      </mesh>

      <group
        position={[
          0,
          length,
          0,
        ]}
      >
        {children}
      </group>
    </group>
  );
}

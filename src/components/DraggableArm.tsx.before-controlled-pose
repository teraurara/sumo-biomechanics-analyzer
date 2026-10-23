import {
  useEffect,
  useMemo,
  useState,
} from "react";
import * as THREE from "three";
import type {
  ThreeEvent,
} from "@react-three/fiber";

type Point3D = [number, number, number];

interface DraggableArmProps {
  role: "subject" | "object";
  jointEditEnabled: boolean;
  side: "left" | "right";
  shoulder: Point3D;
  upperArmLength: number;
  forearmLength: number;
  handLength: number;
  upperArmRadius: number;
  forearmRadius: number;
  color: string;
  selectedJoint: string | null;
  onSelect: (jointName: string) => void;
}

interface LinkProps {
  start: Point3D;
  end: Point3D;
  radius: number;
  color: string;
}

interface JointProps {
  name: string;
  position: Point3D;
  radius: number;
  color: string;
  selectedJoint: string | null;
  onSelect: (jointName: string) => void;
  draggable?: boolean;
  onPointerDown?: (
    event: ThreeEvent<PointerEvent>,
  ) => void;
  onPointerMove?: (
    event: ThreeEvent<PointerEvent>,
  ) => void;
  onPointerUp?: (
    event: ThreeEvent<PointerEvent>,
  ) => void;
}

function Link({
  start,
  end,
  radius,
  color,
}: LinkProps) {
  const startVector = new THREE.Vector3(...start);
  const endVector = new THREE.Vector3(...end);

  const direction = endVector
    .clone()
    .sub(startVector);

  const length = direction.length();

  const midpoint = startVector
    .clone()
    .add(endVector)
    .multiplyScalar(0.5);

  const quaternion = useMemo(() => {
    if (length < 0.0001) {
      return new THREE.Quaternion();
    }

    return new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.clone().normalize(),
    );
  }, [
    direction.x,
    direction.y,
    direction.z,
    length,
  ]);

  if (length < 0.0001) {
    return null;
  }

  return (
    <mesh
      position={[
        midpoint.x,
        midpoint.y,
        midpoint.z,
      ]}
      quaternion={quaternion}
      castShadow
      receiveShadow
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
  color,
  selectedJoint,
  onSelect,
  draggable = false,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: JointProps) {
  const isSelected =
    selectedJoint === name;

  return (
    <mesh
      position={position}
      scale={isSelected ? 1.18 : 1}
      castShadow
      receiveShadow
      onPointerDown={(event) => {
        event.stopPropagation();
        onSelect(name);
        onPointerDown?.(event);
      }}
      onPointerMove={(event) => {
        if (draggable) {
          event.stopPropagation();
        }

        onPointerMove?.(event);
      }}
      onPointerUp={(event) => {
        event.stopPropagation();
        onPointerUp?.(event);
      }}
      onPointerEnter={(event) => {
        event.stopPropagation();

        document.body.style.cursor =
          draggable ? "grab" : "pointer";
      }}
      onPointerLeave={() => {
        document.body.style.cursor = "default";
      }}
    >
      <sphereGeometry args={[radius, 24, 24]} />

      <meshStandardMaterial
        color={
          isSelected
            ? "#ff8c00"
            : color
        }
        emissive={
          isSelected
            ? "#7a2f00"
            : "#000000"
        }
        emissiveIntensity={
          isSelected ? 0.45 : 0
        }
        roughness={0.65}
      />
    </mesh>
  );
}

function distance2D(
  first: Point3D,
  second: Point3D,
) {
  const dx = second[0] - first[0];
  const dy = second[1] - first[1];

  return Math.sqrt(dx * dx + dy * dy);
}

function clampTarget(
  shoulder: Point3D,
  target: Point3D,
  upperArmLength: number,
  forearmLength: number,
): Point3D {
  const dx = target[0] - shoulder[0];
  const dy = target[1] - shoulder[1];

  const distance =
    Math.sqrt(dx * dx + dy * dy);

  const maximumReach =
    upperArmLength +
    forearmLength -
    0.01;

  const minimumReach =
    Math.abs(
      upperArmLength -
      forearmLength,
    ) + 0.02;

  if (distance < 0.0001) {
    return [
      shoulder[0],
      shoulder[1] - minimumReach,
      target[2],
    ];
  }

  const clampedDistance = Math.min(
    Math.max(distance, minimumReach),
    maximumReach,
  );

  const scale =
    clampedDistance / distance;

  return [
    shoulder[0] + dx * scale,
    shoulder[1] + dy * scale,
    target[2],
  ];
}

function solveElbow(
  shoulder: Point3D,
  wrist: Point3D,
  upperArmLength: number,
  forearmLength: number,
  side: "left" | "right",
): Point3D {
  const dx = wrist[0] - shoulder[0];
  const dy = wrist[1] - shoulder[1];

  const distance = Math.max(
    distance2D(shoulder, wrist),
    0.0001,
  );

  const along =
    (
      upperArmLength * upperArmLength -
      forearmLength * forearmLength +
      distance * distance
    ) /
    (2 * distance);

  const perpendicularSquared = Math.max(
    upperArmLength * upperArmLength -
      along * along,
    0,
  );

  const perpendicular =
    Math.sqrt(perpendicularSquared);

  const unitX = dx / distance;
  const unitY = dy / distance;

  const baseX =
    shoulder[0] + along * unitX;

  const baseY =
    shoulder[1] + along * unitY;

  const bendDirection =
    side === "left" ? -1 : 1;

  return [
    baseX +
      bendDirection *
        perpendicular *
        -unitY,
    baseY +
      bendDirection *
        perpendicular *
        unitX,
    wrist[2],
  ];
}

export default function DraggableArm({
  role,
  jointEditEnabled,
  side,
  shoulder,
  upperArmLength,
  forearmLength,
  handLength,
  upperArmRadius,
  forearmRadius,
  color,
  selectedJoint,
  onSelect,
}: DraggableArmProps) {
  const sideSign =
    side === "left" ? -1 : 1;

  const shoulderName =
    `${side}Shoulder`;

  const elbowName =
    `${side}Elbow`;

  const wristName =
    `${side}Wrist`;

  const handName =
    `${side}Hand`;

  const initialWrist =
    useMemo<Point3D>(
      () => [
        shoulder[0] +
          sideSign *
            upperArmLength *
            0.62,
        shoulder[1] -
          upperArmLength *
            0.72 -
          forearmLength *
            0.82,
        shoulder[2] + 0.04,
      ],
      [
        shoulder[0],
        shoulder[1],
        shoulder[2],
        sideSign,
        upperArmLength,
        forearmLength,
      ],
    );

  const [wristTarget, setWristTarget] =
    useState<Point3D>(
      initialWrist,
    );

  const [dragging, setDragging] =
    useState(false);

  useEffect(() => {
    setWristTarget(initialWrist);
  }, [initialWrist]);

  const constrainedWrist = useMemo(
    () =>
      clampTarget(
        shoulder,
        wristTarget,
        upperArmLength,
        forearmLength,
      ),
    [
      shoulder,
      wristTarget,
      upperArmLength,
      forearmLength,
    ],
  );

  const elbow = useMemo(
    () =>
      solveElbow(
        shoulder,
        constrainedWrist,
        upperArmLength,
        forearmLength,
        side,
      ),
    [
      shoulder,
      constrainedWrist,
      upperArmLength,
      forearmLength,
      side,
    ],
  );

  const hand: Point3D = [
    constrainedWrist[0],
    constrainedWrist[1] -
      handLength,
    constrainedWrist[2],
  ];

  const canDrag =
    role === "subject" &&
    jointEditEnabled;

  const handlePointerDown = (
    event: ThreeEvent<PointerEvent>,
  ) => {
    if (!canDrag) {
      return;
    }

    setDragging(true);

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
    if (!canDrag || !dragging) {
      return;
    }

    const movementX =
      event.nativeEvent.movementX;

    const movementY =
      event.nativeEvent.movementY;

    const movementScale = 0.0045;

    setWristTarget(
      (currentTarget) => [
        currentTarget[0] +
          movementX *
            movementScale,
        currentTarget[1] -
          movementY *
            movementScale,
        currentTarget[2],
      ],
    );
  };

  const handlePointerUp = (
    event: ThreeEvent<PointerEvent>,
  ) => {
    if (!canDrag) {
      return;
    }

    setDragging(false);

    document.body.style.cursor =
      "grab";

    const target =
      event.target as Element;

    target.releasePointerCapture?.(
      event.pointerId,
    );
  };

  return (
    <group>
      <Link
        start={shoulder}
        end={elbow}
        radius={upperArmRadius}
        color={color}
      />

      <Link
        start={elbow}
        end={constrainedWrist}
        radius={forearmRadius}
        color={color}
      />

      <Link
        start={constrainedWrist}
        end={hand}
        radius={forearmRadius * 0.82}
        color={color}
      />

      <Joint
        name={shoulderName}
        position={shoulder}
        radius={upperArmRadius * 1.28}
        color={color}
        selectedJoint={selectedJoint}
        onSelect={onSelect}
      />

      <Joint
        name={elbowName}
        position={elbow}
        radius={upperArmRadius * 1.05}
        color={color}
        selectedJoint={selectedJoint}
        onSelect={onSelect}
      />

      <Joint
        name={wristName}
        position={constrainedWrist}
        radius={forearmRadius}
        color={color}
        selectedJoint={selectedJoint}
        onSelect={onSelect}
      />

      <Joint
        name={handName}
        position={hand}
        radius={forearmRadius * 1.35}
        color={color}
        selectedJoint={selectedJoint}
        onSelect={onSelect}
        draggable={canDrag}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      />
    </group>
  );
}

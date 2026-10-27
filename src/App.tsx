import {
  useMemo,
  useState,
} from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import Wrestler from "./components/Wrestler";
import SelectedJointPanel from "./components/SelectedJointPanel";
import SupportTargetMarker from "./components/SupportTargetMarker";
import SupportDiagnostics from "./components/SupportDiagnostics";
import SupportErrorMarker from "./components/SupportErrorMarker";
import BalanceMarker
  from "./components/BalanceMarker";

import BalanceDiagnostics
  from "./components/BalanceDiagnostics";

import type {
  BalanceReport,
} from "./models/balanceReport";
import { useControls } from "leva";
import {
  DEFAULT_POSE_PARAMETERS,
  createPoseFromParameters,
  type PoseParameters,
} from "./models/poseParameters";

import {
  POSE_CONTROL_SCHEMA,
} from "./models/poseControlSchema";

import {
  createDefaultWrestlerPose,
} from "./models/wrestlerPose";

import type {
  SupportMode,
} from "./models/supportPlacement";

import type {
  SupportReport,
} from "./models/supportReport";

const DOHYO_DIAMETER = 4.55;
const DOHYO_RADIUS = DOHYO_DIAMETER / 2;
const DOHYO_HEIGHT = 0.2;

const TAWARA_COUNT = 20;
const TAWARA_LENGTH = 0.64;
const TAWARA_DIAMETER = 0.14;
const TAWARA_RADIUS = TAWARA_DIAMETER / 2;

const TOKUDAWARA_OFFSET = TAWARA_DIAMETER;

const SHIKIRI_LENGTH = 0.9;
const SHIKIRI_WIDTH = 0.06;
const SHIKIRI_GAP = 0.7;

interface TawaraProps {
  angle: number;
  isTokudawara: boolean;
}

function Tawara({ angle, isTokudawara }: TawaraProps) {
  const baseCenterRadius = DOHYO_RADIUS - TAWARA_RADIUS;

  const radius =
    baseCenterRadius +
    (isTokudawara ? TOKUDAWARA_OFFSET : 0);

  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;

  const quaternion = useMemo(() => {
    const initialCylinderAxis = new THREE.Vector3(0, 1, 0);

    const tangentDirection = new THREE.Vector3(
      -Math.sin(angle),
      0,
      Math.cos(angle),
    ).normalize();

    return new THREE.Quaternion().setFromUnitVectors(
      initialCylinderAxis,
      tangentDirection,
    );
  }, [angle]);

  return (
    <mesh
      position={[x, DOHYO_HEIGHT / 2, z]}
      quaternion={quaternion}
      castShadow
      receiveShadow
    >
      <cylinderGeometry
        args={[
          TAWARA_RADIUS,
          TAWARA_RADIUS,
          TAWARA_LENGTH,
          24,
          1,
          false,
        ]}
      />

      <meshStandardMaterial
        color="#c8ad76"
        roughness={0.95}
      />
    </mesh>
  );
}

function TawaraRing() {
  return (
    <group>
      {Array.from(
        { length: TAWARA_COUNT },
        (_, index) => {
          const angle =
            (index / TAWARA_COUNT) * Math.PI * 2;

          const isTokudawara = index % 5 === 0;

          return (
            <Tawara
              key={index}
              angle={angle}
              isTokudawara={isTokudawara}
            />
          );
        },
      )}
    </group>
  );
}

function ShikiriLines() {
  const centerOffset =
    SHIKIRI_GAP / 2 + SHIKIRI_WIDTH / 2;

  return (
    <group>
      {[-centerOffset, centerOffset].map((x) => (
        <mesh
          key={x}
          position={[
            x,
            DOHYO_HEIGHT / 2 + 0.006,
            0,
          ]}
          receiveShadow
        >
          <boxGeometry
            args={[
              SHIKIRI_WIDTH,
              0.012,
              SHIKIRI_LENGTH,
            ]}
          />

          <meshStandardMaterial
            color="#ffffff"
            roughness={0.9}
          />
        </mesh>
      ))}
    </group>
  );
}

function Dohyo() {
  return (
    <group>
      <mesh
        position={[0, 0, 0]}
        receiveShadow
      >
        <cylinderGeometry
          args={[
            DOHYO_RADIUS + 0.25,
            DOHYO_RADIUS + 0.25,
            DOHYO_HEIGHT,
            96,
          ]}
        />

        <meshStandardMaterial
          color="#8a6f4d"
          roughness={1}
        />
      </mesh>

      <TawaraRing />

      <ShikiriLines />
    </group>
  );
}

function Ground() {
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[
        0,
        -DOHYO_HEIGHT / 2 - 0.01,
        0,
      ]}
      receiveShadow
    >
      <planeGeometry args={[50, 50]} />

      <meshStandardMaterial
        color="#333333"
        roughness={1}
      />
    </mesh>
  );
}

export default function App() {
  const [
    poseParameters,
    setPoseParameters,
  ] = useControls(
    "関節パラメータ",
    () => POSE_CONTROL_SCHEMA,
  ) as unknown as [
    PoseParameters,
    (
      values:
        Partial<PoseParameters>
    ) => void,
  ];

  const [
    selectedJoint,
    setSelectedJoint,
  ] = useState<string | null>(
    null,
  );

  const subjectBasePose =
    useMemo(
      () =>
        createDefaultWrestlerPose({
          leftFootTarget: [
            0,
            0,
            0,
          ],

          rightFootTarget: [
            0,
            0,
            0,
          ],
        }),
      [],
    );

  const subjectControlledPose =
    useMemo(
      () =>
        createPoseFromParameters(
          {
            ...DEFAULT_POSE_PARAMETERS,
            ...poseParameters,
          },
          subjectBasePose,
        ),
      [
        poseParameters,
        subjectBasePose,
      ],
    );

  const {
    operationMode,
    showCoordinateDiagnostics,
    contactToleranceCm,
  } = useControls(
    "操作",
    {
      operationMode: {
        value: "camera",
        options: {
          "視点操作": "camera",
          "関節操作": "joint",
        },
        label: "操作モード",
      },

      showCoordinateDiagnostics: {
        value: false,
        label: "座標差を表示",
      },

      contactToleranceCm: {
        value: 1.5,
        min: 0.5,
        max: 5,
        step: 0.1,
        label: "接触許容距離 cm",
      },

    },
  );

  const {
    subjectHeightCm,
    subjectWeightKg,
  } = useControls(
    "主体力士",
    {
      subjectHeightCm: {
        value: 180,
        min: 140,
        max: 230,
        step: 1,
        label: "身長 cm",
      },
      subjectWeightKg: {
        value: 120,
        min: 40,
        max: 300,
        step: 1,
        label: "体重 kg",
      },
    },
  );

  const {
    objectHeightCm,
    objectWeightKg,
  } = useControls(
    "客体力士",
    {
      objectHeightCm: {
        value: 180,
        min: 140,
        max: 230,
        step: 1,
        label: "身長 cm",
      },
      objectWeightKg: {
        value: 120,
        min: 40,
        max: 300,
        step: 1,
        label: "体重 kg",
      },
    },
  );
  const {
    pelvisHeightOffset,
    pelvisLateralOffset,
    lowerSpineSideBend,
    upperSpineSideBend,
    pelvisForwardTilt,
    pelvisSideTilt,
    pelvisTwist,
  } = useControls(
    "姿勢調整",
    {
      pelvisHeightOffset: {
        value: 0,
        min: -0.45,
        max: 0.15,
        step: 0.01,
        label: "骨盤 上下 m",
      },

      pelvisLateralOffset: {
        value: 0,
        min: -0.45,
        max: 0.45,
        step: 0.01,
        label: "骨盤 左右 m",
      },

      pelvisForwardTilt: {
        value: 0,
        min: -90,
        max: 90,
        step: 1,
        label: "骨盤 前後傾 deg",
      },

      pelvisSideTilt: {
        value: 0,
        min: -90,
        max: 90,
        step: 1,
        label: "骨盤 左右傾斜 deg",
      },

      pelvisTwist: {
        value: 0,
        min: -180,
        max: 180,
        step: 1,
        label: "骨盤 回旋 deg",
      },

      lowerSpineSideBend: {
        value: 0,
        min: -60,
        max: 60,
        step: 1,
        label: "腰椎 側屈 deg",
      },

      upperSpineSideBend: {
        value: 0,
        min: -60,
        max: 60,
        step: 1,
        label: "胸椎 側屈 deg",
      },
    },
  );

  const [
    balanceReport,
    setBalanceReport,
  ] = useState<BalanceReport | null>(
    null,
  );

  const [
    supportReport,
    setSupportReport,
  ] = useState<SupportReport | null>(
    null,
  );

  const selectedSupportMode =
    poseParameters.supportMode as SupportMode;

  return (
    <>
      <BalanceDiagnostics
        report={balanceReport}
        visible={
          selectedSupportMode !== "none"
        }
      />

      <SupportDiagnostics
        report={supportReport}
        visible={
          selectedSupportMode ===
            "bothLeftPriority" ||
          selectedSupportMode ===
            "bothRightPriority"
        }
      />

      <SelectedJointPanel
        selectedJoint={selectedJoint}
        values={poseParameters}
        onChange={(patch) =>
          setPoseParameters(patch)
        }
        onClose={() =>
          setSelectedJoint(null)
        }
      />

      <Canvas
      shadows
      camera={{
        position: [0, 6, 10],
        fov: 50,
      }}
    >
      <color
        attach="background"
        args={["#000000"]}
      />

      <ambientLight intensity={1.2} />

      <directionalLight
        castShadow
        position={[5, 10, 5]}
        intensity={2}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />

      <Ground />

      <Dohyo />

      <BalanceMarker
        report={balanceReport}
        visible={
          selectedSupportMode !== "none"
        }
      />

      <SupportErrorMarker
        report={supportReport}
        visible={
          selectedSupportMode ===
            "bothLeftPriority" ||
          selectedSupportMode ===
            "bothRightPriority"
        }
        surfaceY={
          DOHYO_HEIGHT / 2 +
          0.025
        }
      />

      <SupportTargetMarker
        x={poseParameters.supportFootX}
        y={DOHYO_HEIGHT / 2 + 0.012}
        z={poseParameters.supportFootZ}
        yawDeg={
          poseParameters.supportFootYaw
        }
        visible={
          selectedSupportMode !== "none"
        }
      />

      <SupportTargetMarker
        x={
          poseParameters
            .secondarySupportFootX
        }
        y={DOHYO_HEIGHT / 2 + 0.016}
        z={
          poseParameters
            .secondarySupportFootZ
        }
        yawDeg={
          poseParameters
            .secondarySupportFootYaw
        }
        visible={
          selectedSupportMode ===
            "bothLeftPriority" ||
          selectedSupportMode ===
            "bothRightPriority"
        }
      />


      <Wrestler
        role="subject"
        showCoordinateDiagnostics={
          showCoordinateDiagnostics
        }
        supportSurfaceY={
          DOHYO_HEIGHT / 2
        }
        contactTolerance={
          contactToleranceCm / 100
        }
        jointEditEnabled={false}
        controlledPose={
          subjectControlledPose
        }
        supportPlacement={{
          mode:
            selectedSupportMode,

          targetX:
            poseParameters.supportFootX,

          targetZ:
            poseParameters.supportFootZ,

          targetYawDeg:
            poseParameters.supportFootYaw,

          secondaryTargetX:
            poseParameters
              .secondarySupportFootX,

          secondaryTargetZ:
            poseParameters
              .secondarySupportFootZ,

          secondaryTargetYawDeg:
            poseParameters
              .secondarySupportFootYaw,
        }}
        onSupportReport={
          setSupportReport
        }
        onBalanceReport={
          setBalanceReport
        }
        onJointSelect={
          setSelectedJoint
        }
        position={[-0.85, DOHYO_HEIGHT / 2, 0]}
        rotation={[0, Math.PI / 2, 0]}
        heightCm={subjectHeightCm}
        weightKg={subjectWeightKg}
        pelvisHeightOffset={
          pelvisHeightOffset
        }
        pelvisLateralOffset={
          pelvisLateralOffset
        }
        lowerSpineSideBend={
          lowerSpineSideBend
        }
        upperSpineSideBend={
          upperSpineSideBend
        }
        pelvisForwardTilt={
          pelvisForwardTilt
        }
        pelvisSideTilt={
          pelvisSideTilt
        }
        pelvisTwist={
          pelvisTwist
        }
        color="#ffffff"
      />

      <Wrestler
        role="object"
        jointEditEnabled={false}
        position={[0.85, DOHYO_HEIGHT / 2, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        heightCm={objectHeightCm}
        weightKg={objectWeightKg}
        color="#d9e8ff"
      />

      <OrbitControls
        makeDefault
        enabled={operationMode === "camera"}
      />
      </Canvas>
    </>
  );
}

import {
  useEffect,
  useMemo,
  useState,
} from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import Wrestler from "./components/Wrestler";
import WorkspaceToolbar, {
  type WorkspaceViewMode,
} from "./components/WorkspaceToolbar";
import SelectedJointPanel from "./components/SelectedJointPanel";
import JointTargetSelector
  from "./components/JointTargetSelector";
import PoseArrayPanel
  from "./components/PoseArrayPanel";
import PelvisControlPanel, {
  type PelvisControlValues,
} from "./components/PelvisControlPanel";
import SupportTargetMarker from "./components/SupportTargetMarker";
import SupportDiagnostics from "./components/SupportDiagnostics";
import SupportErrorMarker from "./components/SupportErrorMarker";
import BalanceMarker
  from "./components/BalanceMarker";

import BalanceDiagnostics
  from "./components/BalanceDiagnostics";

import StaticLoadDiagnostics
  from "./components/StaticLoadDiagnostics";

import SubjectAnomalyDiagnostics
  from "./components/SubjectAnomalyDiagnostics";

import {
  detectSubjectAnomalies,
} from "./utils/subjectAnomalyDetection";

import GroundReactionForceMarker
  from "./components/GroundReactionForceMarker";

import {
  calculateStaticLoadDistribution,
} from "./utils/staticLoadDistribution";

import type {
  BalanceReport,
} from "./models/balanceReport";
import {
  Leva,
  useControls,
} from "leva";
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

  /*
   * 客体は主体のLeva状態から完全に分離する。
   */
  const [
    objectPoseParameters,
    setObjectPoseParameters,
  ] = useState<PoseParameters>(
    () => ({
      ...DEFAULT_POSE_PARAMETERS,
      supportMode: "none",
    }),
  );

  const [
    objectPelvisValues,
    setObjectPelvisValues,
  ] = useState<
    PelvisControlValues & {
      lowerSpineSideBend: number;
      upperSpineSideBend: number;
    }
  >({
    pelvisHeightOffset: 0,
    pelvisLateralOffset: 0,
    pelvisForwardOffset: 0,
    pelvisForwardTilt: 0,
    pelvisSideTilt: 0,
    pelvisTwist: 0,
    lowerSpineSideBend: 0,
    upperSpineSideBend: 0,
  });

  const [
    activeWrestler,
    setActiveWrestler,
  ] = useState<
    "subject" | "object"
  >("subject");

  const [
    viewMode,
    setViewMode,
  ] = useState<WorkspaceViewMode>(
    "edit",
  );

  const [
    analysisPanel,
    setAnalysisPanel,
  ] = useState<
    | "none"
    | "balance"
    | "load"
    | "anomaly"
  >("none");

  const [
    showForceVectors,
    setShowForceVectors,
  ] = useState(false);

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

  const objectBasePose =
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

  const objectControlledPose =
    useMemo(
      () =>
        createPoseFromParameters(
          objectPoseParameters,
          objectBasePose,
        ),
      [
        objectPoseParameters,
        objectBasePose,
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
  const [
    pelvisControlValues,
    setPelvisControlValues,
  ] = useControls(
    "姿勢調整",
    () => ({
      pelvisHeightOffset: {
        value: 0,
        min: -0.45,
        max: 0.25,
        step: 0.01,
        label: "骨盤 上下 m",
      },

      pelvisLateralOffset: {
        value: 0,
        min: -0.6,
        max: 0.6,
        step: 0.01,
        label: "骨盤 左右 m",
      },

      pelvisForwardOffset: {
        value: 0,
        min: -0.6,
        max: 0.6,
        step: 0.01,
        label: "骨盤 前後 m",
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
        label: "腰椎追加側屈 deg",
      },

      upperSpineSideBend: {
        value: 0,
        min: -60,
        max: 60,
        step: 1,
        label: "胸椎追加側屈 deg",
      },
    }),
  ) as unknown as [
    PelvisControlValues & {
      lowerSpineSideBend: number;
      upperSpineSideBend: number;
    },
    (
      values:
        Partial<
          PelvisControlValues & {
            lowerSpineSideBend:
              number;
            upperSpineSideBend:
              number;
          }
        >
    ) => void,
  ];

  const {
    pelvisHeightOffset,
    pelvisLateralOffset,
    pelvisForwardOffset,
    pelvisForwardTilt,
    pelvisSideTilt,
    pelvisTwist,
    lowerSpineSideBend,
    upperSpineSideBend,
  } = pelvisControlValues;

  const [
    balanceReport,
    setBalanceReport,
  ] = useState<BalanceReport | null>(
    null,
  );

  const [
    objectBalanceReport,
    setObjectBalanceReport,
  ] = useState<BalanceReport | null>(
    null,
  );

  const [
    supportReport,
    setSupportReport,
  ] = useState<SupportReport | null>(
    null,
  );

  const [
    objectSupportReport,
    setObjectSupportReport,
  ] = useState<SupportReport | null>(
    null,
  );

  /*
   * Stage 2A-1:
   * 次工程で客体Wrestlerへ接続する。
   */

  const selectedSupportMode =
    poseParameters.supportMode as SupportMode;

  const activePoseParameters:
    PoseParameters =
      activeWrestler === "subject"
        ? poseParameters
        : objectPoseParameters;

  const activePelvisValues =
    activeWrestler === "subject"
      ? {
          pelvisHeightOffset,
          pelvisLateralOffset,
          pelvisForwardOffset,
          pelvisForwardTilt,
          pelvisSideTilt,
          pelvisTwist,
          lowerSpineSideBend,
          upperSpineSideBend,
        }
      : objectPelvisValues;

  const applyActivePosePatch = (
    patch:
      Partial<PoseParameters>,
  ) => {
    if (
      activeWrestler === "object"
    ) {
      setObjectPoseParameters(
        (current) => ({
          ...current,
          ...patch,
        }),
      );

      return;
    }

    setPoseParameters(
      patch,
    );
  };

  const applyActivePelvisPatch = (
    patch:
      Partial<
        typeof objectPelvisValues
      >,
  ) => {
    if (
      activeWrestler === "object"
    ) {
      setObjectPelvisValues(
        (current) => ({
          ...current,
          ...patch,
        }),
      );

      return;
    }

    setPelvisControlValues(
      patch,
    );
  };

  const preliminaryStaticLoadReport =
    useMemo(
      () =>
        balanceReport
          ? calculateStaticLoadDistribution(
              balanceReport,
              subjectWeightKg,
            )
          : null,
      [
        balanceReport,
        subjectWeightKg,
      ],
    );

  const subjectAnomalyReport =
    useMemo(
      () =>
        detectSubjectAnomalies({
          balanceReport,
          staticLoadReport:
            preliminaryStaticLoadReport,
          supportMode:
            selectedSupportMode,
          dohyoRadius:
            DOHYO_RADIUS,
        }),
      [
        balanceReport,
        preliminaryStaticLoadReport,
        selectedSupportMode,
      ],
    );

  /*
   * blocking errorがある場合は、
   * 誤った地面反力を表示しない。
   */
  const staticLoadReport =
    subjectAnomalyReport
      .hasBlockingError
      ? null
      : preliminaryStaticLoadReport;


  useEffect(() => {
    const handleKeyDown = (
      event: KeyboardEvent,
    ) => {
      const target =
        event.target as
          HTMLElement | null;

      const typing =
        target?.tagName ===
          "INPUT" ||
        target?.tagName ===
          "TEXTAREA" ||
        target?.tagName ===
          "SELECT";

      if (typing) {
        return;
      }

      if (
        event.key === "Escape"
      ) {
        setSelectedJoint(
          null,
        );

        setViewMode(
          "edit",
        );

        return;
      }

      if (
        event.key.toLowerCase() ===
        "f"
      ) {
        setSelectedJoint(
          null,
        );

        setViewMode(
          (current) =>
            current === "focus"
              ? "edit"
              : "focus",
        );
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown,
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown,
      );
    };
  }, []);

  const objectSupportMode =
    objectPoseParameters
      .supportMode as SupportMode;

  const objectPreliminaryStaticLoadReport =
    useMemo(
      () =>
        objectBalanceReport
          ? calculateStaticLoadDistribution(
              objectBalanceReport,
              objectWeightKg,
            )
          : null,
      [
        objectBalanceReport,
        objectWeightKg,
      ],
    );

  const objectAnomalyReport =
    useMemo(
      () =>
        detectSubjectAnomalies({
          balanceReport:
            objectBalanceReport,

          staticLoadReport:
            objectPreliminaryStaticLoadReport,

          supportMode:
            objectSupportMode,

          dohyoRadius:
            DOHYO_RADIUS,
        }),
      [
        objectBalanceReport,
        objectPreliminaryStaticLoadReport,
        objectSupportMode,
      ],
    );

  const objectStaticLoadReport =
    objectAnomalyReport
      .hasBlockingError
      ? null
      : objectPreliminaryStaticLoadReport;

  /*
   * 次工程で荷重・異常診断パネルへ接続する。
   */

  const activeStaticLoadReport =
    activeWrestler === "subject"
      ? staticLoadReport
      : objectStaticLoadReport;

  const activeSupportMode =
    activeWrestler === "subject"
      ? selectedSupportMode
      : objectSupportMode;

  const activeAnomalyReport =
    activeWrestler === "subject"
      ? subjectAnomalyReport
      : objectAnomalyReport;

  const activeSupportReport =
    activeWrestler === "subject"
      ? supportReport
      : objectSupportReport;

  const activeBalanceReport =
    activeWrestler === "subject"
      ? balanceReport
      : objectBalanceReport;

  return (
    <>
      {viewMode === "edit" && (
      <JointTargetSelector
        activeWrestler={
          activeWrestler
        }
        selectedJoint={
          selectedJoint
        }
        onSelectJoint={(
          jointName,
        ) => {
          setSelectedJoint(
            jointName,
          );
        }}
      />
      )}

      <Leva
        hidden={
          viewMode !== "edit" ||
          activeWrestler !==
            "subject"
        }
        collapsed
        hideCopyButton
        titleBar={{
          title:
            "主体力士設定",

          drag: true,
          filter: false,
        }}
      />

      <WorkspaceToolbar
        activeWrestler={
          activeWrestler
        }
        onActiveWrestlerChange={(
          target,
        ) => {
          setActiveWrestler(
            target,
          );

          setSelectedJoint(
            null,
          );
        }}
        viewMode={
          viewMode
        }
        onViewModeChange={(
          mode,
        ) => {
          setViewMode(
            mode,
          );

          if (
            mode !== "edit"
          ) {
            setSelectedJoint(
              null,
            );
          }

          if (
            mode !==
              "analysis"
          ) {
            setShowForceVectors(
              false,
            );
          }
        }}
        analysisPanel={
          analysisPanel
        }
        onAnalysisPanelChange={
          setAnalysisPanel
        }
        showForceVectors={
          showForceVectors
        }
        onShowForceVectorsChange={
          setShowForceVectors
        }
      />

      {viewMode === "analysis" &&
      analysisPanel === "anomaly" && (
      <SubjectAnomalyDiagnostics
        report={
          activeAnomalyReport
        }
      />
      )}

      {viewMode === "analysis" &&
      analysisPanel === "load" && (
      <StaticLoadDiagnostics
        report={
          activeStaticLoadReport
        }
        visible={
          activeSupportMode !==
            "none"
        }
      />
      )}

      {viewMode === "analysis" &&
      analysisPanel === "balance" && (
      <BalanceDiagnostics
        report={
          activeBalanceReport
        }
        visible={
          selectedSupportMode !== "none"
        }
      />
      )}

      <SupportDiagnostics
        report={
          activeSupportReport
        }
        visible={
          activeSupportMode ===
            "bothLeftPriority" ||
          activeSupportMode ===
            "bothRightPriority"
        }
      />

      {viewMode === "edit" && (
      <div
        style={{
          position: "fixed",
          left: 16,
          top: 76,
          zIndex: 999,
          display: "flex",
          gap: 8,
          flexWrap: "wrap",
          maxWidth:
            "calc(100vw - 32px)",
          pointerEvents: "auto",
        }}
      >
        <button
          type="button"
          onClick={() => {
            const posePatch:
              Partial<PoseParameters> = {
                ...DEFAULT_POSE_PARAMETERS,
              };

            setPoseParameters(
              posePatch,
            );

            setPelvisControlValues({
              pelvisHeightOffset: 0,
              pelvisLateralOffset: 0,
              pelvisForwardOffset: 0,
              pelvisForwardTilt: 0,
              pelvisSideTilt: 0,
              pelvisTwist: 0,
              lowerSpineSideBend: 0,
              upperSpineSideBend: 0,
            });

            setSelectedJoint(null);
          }}
          style={{
            border:
              "1px solid rgba(255,255,255,0.2)",
            borderRadius: 7,
            padding: "7px 10px",
            background:
              "rgba(20,24,30,0.9)",
            color: "#ffffff",
            cursor: "pointer",
          }}
        >
          全身リセット
        </button>

        <button
          type="button"
          onClick={() => {
            setPoseParameters({
              supportMode:
                DEFAULT_POSE_PARAMETERS
                  .supportMode,

              supportFootX:
                DEFAULT_POSE_PARAMETERS
                  .supportFootX,

              supportFootZ:
                DEFAULT_POSE_PARAMETERS
                  .supportFootZ,

              supportFootYaw:
                DEFAULT_POSE_PARAMETERS
                  .supportFootYaw,

              secondarySupportFootX:
                DEFAULT_POSE_PARAMETERS
                  .secondarySupportFootX,

              secondarySupportFootZ:
                DEFAULT_POSE_PARAMETERS
                  .secondarySupportFootZ,

              secondarySupportFootYaw:
                DEFAULT_POSE_PARAMETERS
                  .secondarySupportFootYaw,
            });
          }}
          style={{
            border:
              "1px solid rgba(255,255,255,0.2)",
            borderRadius: 7,
            padding: "7px 10px",
            background:
              "rgba(20,24,30,0.9)",
            color: "#ffffff",
            cursor: "pointer",
          }}
        >
          支持配置リセット
        </button>
      </div>
      )}

      {viewMode === "edit" && (
      <PelvisControlPanel
        key={
          `pelvis-${activeWrestler}`
        }
        visible={
          selectedJoint ===
          "pelvis"
        }
        values={{
          pelvisHeightOffset:
            activePelvisValues
              .pelvisHeightOffset,

          pelvisLateralOffset:
            activePelvisValues
              .pelvisLateralOffset,

          pelvisForwardOffset:
            activePelvisValues
              .pelvisForwardOffset,

          pelvisForwardTilt:
            activePelvisValues
              .pelvisForwardTilt,

          pelvisSideTilt:
            activePelvisValues
              .pelvisSideTilt,

          pelvisTwist:
            activePelvisValues
              .pelvisTwist,
        }}
        onChange={(patch) => {
          applyActivePelvisPatch(
            patch,
          );
        }}
        onReset={() => {
          applyActivePelvisPatch({
            pelvisHeightOffset: 0,
            pelvisLateralOffset: 0,
            pelvisForwardOffset: 0,
            pelvisForwardTilt: 0,
            pelvisSideTilt: 0,
            pelvisTwist: 0,
          });
        }}
        onClose={() => {
          setSelectedJoint(
            null,
          );
        }}
      />
      )}

      {viewMode === "edit" && (
      <SelectedJointPanel
        key={
          `${activeWrestler}-${selectedJoint ?? "none"}`
        }
        selectedJoint={
          selectedJoint === "pelvis"
            ? null
            : selectedJoint
        }
        values={
          activePoseParameters
        }
        onChange={(patch) => {
          applyActivePosePatch(
            patch,
          );
        }}
        onReset={(keys) => {
          const patch:
            Partial<PoseParameters> = {};

          for (const key of keys) {
            const defaultValue =
              DEFAULT_POSE_PARAMETERS[
                key
              ];

            if (
              typeof defaultValue ===
                "number" &&
              Number.isFinite(
                defaultValue,
              )
            ) {
              (
                patch as Record<
                  string,
                  number
                >
              )[key] =
                defaultValue;
            }
          }

          applyActivePosePatch(
            patch,
          );
        }}
        onClose={() => {
          setSelectedJoint(
            null,
          );
        }}
      />
      )}

      {viewMode === "edit" && (
      <PoseArrayPanel
        key={
          `pose-array-${activeWrestler}`
        }
        poseParameters={
          activePoseParameters
        }
        pelvisValues={{
          pelvisHeightOffset:
            activePelvisValues
              .pelvisHeightOffset,

          pelvisLateralOffset:
            activePelvisValues
              .pelvisLateralOffset,

          pelvisForwardOffset:
            activePelvisValues
              .pelvisForwardOffset,

          pelvisForwardTilt:
            activePelvisValues
              .pelvisForwardTilt,

          pelvisSideTilt:
            activePelvisValues
              .pelvisSideTilt,

          pelvisTwist:
            activePelvisValues
              .pelvisTwist,

          lowerSpineSideBend:
            activePelvisValues
              .lowerSpineSideBend,

          upperSpineSideBend:
            activePelvisValues
              .upperSpineSideBend,
        }}
        onApplyPose={(patch) => {
          applyActivePosePatch(
            patch,
          );
        }}
        onApplyPelvis={(
          patch,
        ) => {
          applyActivePelvisPatch(
            patch,
          );
        }}
      />
      )}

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

      <GroundReactionForceMarker
        report={
          activeStaticLoadReport
        }
        visible={
          viewMode ===
            "analysis" &&
          showForceVectors &&
          activeSupportMode !==
            "none"
        }
      />

      <BalanceMarker
        report={
          activeBalanceReport
        }
        visible={
          activeSupportMode !== "none"
        }
      />

      <SupportErrorMarker
        report={
          activeSupportReport
        }
        visible={
          activeSupportMode ===
            "bothLeftPriority" ||
          activeSupportMode ===
            "bothRightPriority"
        }
        surfaceY={
          DOHYO_HEIGHT / 2 +
          0.025
        }
      />

      <SupportTargetMarker
        x={
          activePoseParameters
            .supportFootX
        }
        y={
          DOHYO_HEIGHT / 2 +
          0.012
        }
        z={
          activePoseParameters
            .supportFootZ
        }
        yawDeg={
          activePoseParameters
            .supportFootYaw
        }
        visible={
          activeSupportMode !==
            "none"
        }
      />

      <SupportTargetMarker
        x={
          activePoseParameters
            .secondarySupportFootX
        }
        y={
          DOHYO_HEIGHT / 2 +
          0.016
        }
        z={
          activePoseParameters
            .secondarySupportFootZ
        }
        yawDeg={
          activePoseParameters
            .secondarySupportFootYaw
        }
        visible={
          activeSupportMode ===
            "bothLeftPriority" ||
          activeSupportMode ===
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
        jointEditEnabled={
          activeWrestler ===
          "subject"
        }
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
        onJointSelect={(
          jointName,
        ) => {
          setActiveWrestler(
            "subject",
          );

          setSelectedJoint(
            jointName,
          );
        }}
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
        pelvisForwardOffset={
          pelvisForwardOffset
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
        jointEditEnabled={
          activeWrestler ===
          "object"
        }
        controlledPose={
          objectControlledPose
        }
        onJointSelect={(
          jointName,
        ) => {
          setActiveWrestler(
            "object",
          );

          setSelectedJoint(
            jointName,
          );
        }}
        onSupportReport={
          setObjectSupportReport
        }
        onBalanceReport={
          setObjectBalanceReport
        }
        position={[
          0.85,
          DOHYO_HEIGHT / 2,
          0,
        ]}
        rotation={[
          0,
          -Math.PI / 2,
          0,
        ]}
        heightCm={
          objectHeightCm
        }
        weightKg={
          objectWeightKg
        }
        pelvisHeightOffset={
          objectPelvisValues
            .pelvisHeightOffset
        }
        pelvisLateralOffset={
          objectPelvisValues
            .pelvisLateralOffset
        }
        pelvisForwardOffset={
          objectPelvisValues
            .pelvisForwardOffset
        }
        lowerSpineSideBend={
          objectPelvisValues
            .lowerSpineSideBend
        }
        upperSpineSideBend={
          objectPelvisValues
            .upperSpineSideBend
        }
        pelvisForwardTilt={
          objectPelvisValues
            .pelvisForwardTilt
        }
        pelvisSideTilt={
          objectPelvisValues
            .pelvisSideTilt
        }
        pelvisTwist={
          objectPelvisValues
            .pelvisTwist
        }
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

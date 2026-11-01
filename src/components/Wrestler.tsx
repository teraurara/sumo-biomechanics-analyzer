import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import ArticulatedArm from "./ArticulatedArm";
import ArticulatedLeg from "./ArticulatedLeg";
import SpineControl from "./SpineControl";
import ShoulderGirdle from "./ShoulderGirdle";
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

import type {
  SupportPlacement,
} from "../models/supportPlacement";

import type {
  SupportReport,
} from "../models/supportReport";

import type {
  BalanceReport,
  SupportBounds,
} from "../models/balanceReport";

import {
  calculateFreeFootAnchor,
} from "../utils/legKinematics";

import {
  calculateBodyKinematics,
} from "../utils/bodyKinematics";

import {
  calculateSoleContactGeometry,
  deduplicateContactPoints,
} from "../utils/soleContactGeometry";

import {
  convexHull,
  distanceToPolygonEdge,
  isPointInPolygon,
} from "../utils/supportGeometry";

import CoordinateMismatchOverlay
  from "./CoordinateMismatchOverlay";

import {
  calculateRenderedLegJoints,
} from "../utils/renderedLegKinematics";

type Point3D = [number, number, number];

function normalizeAngleDifference(
  angleDeg: number,
): number {
  return (
    (
      angleDeg + 180
    ) % 360 +
    360
  ) % 360 - 180;
}

type FootContactType =
  BalanceReport["contact"]["left"]["type"];

function classifyFootContact(
  side: "left" | "right",
  indices: number[],
): FootContactType {
  const uniqueIndices =
    [...new Set(indices)]
      .sort(
        (first, second) =>
          first - second,
      );

  if (uniqueIndices.length === 0) {
    return "none";
  }

  if (uniqueIndices.length === 1) {
    return "point";
  }

  if (uniqueIndices.length === 4) {
    return "fullSole";
  }

  if (uniqueIndices.length === 3) {
    return "partialArea";
  }

  const key =
    uniqueIndices.join(",");

  if (key === "2,3") {
    return "toe";
  }

  if (key === "0,1") {
    return "heel";
  }

  /*
   * 頂点番号:
   * 0 = 踵・ローカル左
   * 1 = 踵・ローカル右
   * 2 = つま先・ローカル右
   * 3 = つま先・ローカル左
   *
   * 左足と右足では内側・外側が反転する。
   */
  if (key === "0,3") {
    return side === "left"
      ? "lateralEdge"
      : "medialEdge";
  }

  if (key === "1,2") {
    return side === "left"
      ? "medialEdge"
      : "lateralEdge";
  }

  return "partialArea";
}

interface WrestlerProps {
  position?: Point3D;
  rotation?: Point3D;
  heightCm?: number;
  weightKg?: number;
  color?: string;
  role?: "subject" | "object";
  jointEditEnabled?: boolean;
  controlledPose?: WrestlerPose;
  supportPlacement?: SupportPlacement;
  onSupportReport?: (report: SupportReport) => void;
  onBalanceReport?: (report: BalanceReport) => void;
  onJointSelect?: (jointName: string) => void;
  showCoordinateDiagnostics?: boolean;
  supportSurfaceY?: number;
  contactTolerance?: number;
  pelvisHeightOffset?: number;
  pelvisLateralOffset?: number;
  pelvisForwardOffset?: number;
  lowerSpineSideBend?: number;
  upperSpineSideBend?: number;
  pelvisTwist?: number;
  pelvisSideTilt?: number;
  pelvisForwardTilt?: number;
}

export default function Wrestler({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  heightCm = 180,
  weightKg = 120,
  color = "#ffffff",
  role = "object",
  jointEditEnabled = false,
  controlledPose,
  supportPlacement,
  onSupportReport,
  onBalanceReport,
  onJointSelect,
  showCoordinateDiagnostics = false,
  supportSurfaceY = 0.1,
  contactTolerance = 0.015,
  pelvisHeightOffset = 0,
  pelvisLateralOffset = 0,
  pelvisForwardOffset = 0,
  lowerSpineSideBend = 0,
  upperSpineSideBend = 0,
  pelvisTwist = 0,
  pelvisSideTilt = 0,
  pelvisForwardTilt = 0,
}: WrestlerProps) {
  const dimensions =
    useMemo(
      () =>
        createBodyDimensions({
          heightCm,
          weightKg,
        }),
      [
        heightCm,
        weightKg,
      ],
    );

  const masses =
    useMemo(
      () =>
        createMassDistribution({
          heightCm,
          weightKg,
        }),
      [
        heightCm,
        weightKg,
      ],
    );

  const [selectedJoint, setSelectedJoint] =
    useState<string | null>(null);

  const selectJoint = (
    jointName: string,
  ) => {
    /*
     * 選択通知は主体・客体の双方で行う。
     * 実際の更新先はApp側で決定する。
     */
    setSelectedJoint(
      jointName,
    );

    onJointSelect?.(
      jointName,
    );

    const definition =
      getJointDefinition(
        jointName,
      );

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


  /*
   * Three.jsローカル座標では、
   * 力士本人の左側を+X、
   * 右側を-Xとして扱う。
   */
  const leftHip: Point3D = [
    hipHalfWidth,
    hipY,
    0,
  ];

  const rightHip: Point3D = [
    -hipHalfWidth,
    hipY,
    0,
  ];

  const leftAnkle: Point3D = [
    hipHalfWidth * 1.18,
    ankleY,
    0,
  ];

  const rightAnkle: Point3D = [
    -hipHalfWidth * 1.18,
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

  const pelvisSelected =
    selectedJoint === "pelvis";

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
    pelvisForwardOffset,
  ];

  /*
   * 計算ユーティリティへ渡す度単位の骨盤角度。
   * Three.jsのrotation propには、下のラジアン値を使用する。
   */
  const pelvisRotationDegrees:
    Point3D = [
      pelvisForwardTilt,
      pelvisTwist,
      pelvisSideTilt,
    ];

  const pelvisRotationRadians:
    Point3D = [
      THREE.MathUtils.degToRad(
        pelvisForwardTilt,
      ),

      THREE.MathUtils.degToRad(
        pelvisTwist,
      ),

      THREE.MathUtils.degToRad(
        pelvisSideTilt,
      ),
    ];

  const pelvisQuaternion =
    useMemo(
      () =>
        new THREE.Quaternion()
          .setFromEuler(
            new THREE.Euler(
              pelvisRotationRadians[0],
              pelvisRotationRadians[1],
              pelvisRotationRadians[2],
              "XYZ",
            ),
          ),
      [
        pelvisRotationDegrees[0],
        pelvisRotationDegrees[1],
        pelvisRotationDegrees[2],
      ],
    );

  const movedPelvis: Point3D = [
    pelvis[0] +
      pelvisOffset[0],
    pelvis[1] +
      pelvisOffset[1],
    pelvis[2] +
      pelvisOffset[2],
  ];

  const rotatePointAroundPelvis = (
    point: Point3D,
  ): Point3D => {
    const relativePoint =
      new THREE.Vector3(
        point[0] - pelvis[0],
        point[1] - pelvis[1],
        point[2] - pelvis[2],
      );

    relativePoint.applyQuaternion(
      pelvisQuaternion,
    );

    return [
      movedPelvis[0] +
        relativePoint.x,

      movedPelvis[1] +
        relativePoint.y,

      movedPelvis[2] +
        relativePoint.z,
    ];
  };

  const movedLeftHip: Point3D =
    rotatePointAroundPelvis(
      leftHip,
    );

  const movedRightHip: Point3D =
    rotatePointAroundPelvis(
      rightHip,
    );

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
      heightCm,
      weightKg,
    ],
  );

  const [pose, setPose] =
    useState<WrestlerPose>(
      initialPose,
    );

  const displayPose =
    controlledPose ?? pose;


  useEffect(() => {
    setPose(initialPose);
  }, [
    heightCm,
    weightKg,
    initialPose,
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

  const supportLegGeometry =
    useMemo(
      () => ({
        thighLength:
          dimensions.thighLength,

        lowerLegLength:
          dimensions.lowerLegLength,

        footLength:
          dimensions.footLength,

        footHeight,

        lowerLegRadius,
      }),
      [
        dimensions.thighLength,
        dimensions.lowerLegLength,
        dimensions.footLength,
        footHeight,
        lowerLegRadius,
      ],
    );

  /*
   * 支持足の足裏最小Yを求めるための
   * ローカル順運動学。
   *
   * 後段の解析用bodyKinematicsとは独立させ、
   * 既存コードの宣言順を変更しない。
   */
  const supportKinematics =
    useMemo(
      () =>
        calculateBodyKinematics({
          dimensions,
          masses,
          pose: displayPose,

          pelvisPosition:
            movedPelvis,

          pelvisRotation:
            pelvisRotationDegrees,

          footHeight,
          shoulderHalfWidth,
          hipHalfWidth,
        }),
      [
        dimensions,
        masses,
        displayPose,
        movedPelvis[0],
        movedPelvis[1],
        movedPelvis[2],
        pelvisRotationDegrees[0],
        pelvisRotationDegrees[1],
        pelvisRotationDegrees[2],
        footHeight,
        shoulderHalfWidth,
        hipHalfWidth,
      ],
    );

  const calculatedLeftFoot =
    calculateFreeFootAnchor(
      movedLeftHip,
      displayPose.leftLeg,
      supportLegGeometry,
      pelvisRotationDegrees,
    );

  const calculatedRightFoot =
    calculateFreeFootAnchor(
      movedRightHip,
      displayPose.rightLeg,
      supportLegGeometry,
      pelvisRotationDegrees,
    );

  const primarySupportFoot =
    supportPlacement?.mode === "right" ||
    supportPlacement?.mode ===
      "bothRightPriority"
      ? calculatedRightFoot
      : calculatedLeftFoot;

  const supportEnabled =
    supportPlacement !== undefined &&
    supportPlacement.mode !== "none";

  const supportYaw =
    supportEnabled
      ? THREE.MathUtils.degToRad(
          supportPlacement.targetYawDeg,
        )
      : 0;

  const alignedRotation: Point3D = [
    rotation[0],
    rotation[1] + supportYaw,
    rotation[2],
  ];

  const alignedRootQuaternion =
    useMemo(
      () =>
        new THREE.Quaternion()
          .setFromEuler(
            new THREE.Euler(
              alignedRotation[0],
              alignedRotation[1],
              alignedRotation[2],
              "XYZ",
            ),
          ),
      [
        alignedRotation[0],
        alignedRotation[1],
        alignedRotation[2],
      ],
    );

  const rotatedPrimaryFoot =
    new THREE.Vector3(
      ...primarySupportFoot,
    ).applyQuaternion(
      alignedRootQuaternion,
    );

  /*
   * まず主支持足アンカーのX・Zだけを
   * 目標座標へ合わせる。
   *
   * Yは足首中心ではなく、
   * 支持対象の足裏最小Yから補正する。
   */
  const horizontalAlignedPosition:
    Point3D =
      supportEnabled
        ? [
            supportPlacement.targetX -
              rotatedPrimaryFoot.x,

            position[1],

            supportPlacement.targetZ -
              rotatedPrimaryFoot.z,
          ]
        : [
            position[0],
            position[1],
            position[2],
          ];

  const transformSupportPoint = (
    point: Point3D,
  ): Point3D => {
    const transformed =
      new THREE.Vector3(
        ...point,
      ).applyQuaternion(
        alignedRootQuaternion,
      );

    return [
      horizontalAlignedPosition[0] +
        transformed.x,

      horizontalAlignedPosition[1] +
        transformed.y,

      horizontalAlignedPosition[2] +
        transformed.z,
    ];
  };

  const provisionalLeftSole =
    supportKinematics
      .soleVertices.left.map(
        transformSupportPoint,
      );

  const provisionalRightSole =
    supportKinematics
      .soleVertices.right.map(
        transformSupportPoint,
      );

  /*
   * 支持モードに応じて、
   * 鉛直補正の基準とする足裏を選ぶ。
   *
   * 片足支持では反対足を含めないため、
   * 浮脚が土俵へ吸着されない。
   */
  const supportSoleVertices:
    Point3D[] =
      supportPlacement?.mode ===
        "left"
        ? provisionalLeftSole
        : supportPlacement?.mode ===
            "right"
          ? provisionalRightSole
          : supportPlacement?.mode ===
                "bothLeftPriority" ||
              supportPlacement?.mode ===
                "bothRightPriority"
            ? [
                ...provisionalLeftSole,
                ...provisionalRightSole,
              ]
            : [];

  const minimumSupportY =
    supportSoleVertices.length > 0
      ? Math.min(
          ...supportSoleVertices.map(
            (point) => point[1],
          ),
        )
      : supportSurfaceY;

  const verticalCorrection =
    supportEnabled
      ? supportSurfaceY -
        minimumSupportY
      : 0;

  const alignedPosition: Point3D = [
    horizontalAlignedPosition[0],

    horizontalAlignedPosition[1] +
      verticalCorrection,

    horizontalAlignedPosition[2],
  ];

  const secondarySupportFoot =
    supportPlacement?.mode ===
      "bothRightPriority"
      ? calculatedLeftFoot
      : calculatedRightFoot;

  const rotatedSecondaryFoot =
    new THREE.Vector3(
      ...secondarySupportFoot,
    ).applyQuaternion(
      alignedRootQuaternion,
    );

  const secondaryFootWorld: Point3D = [
    alignedPosition[0] +
      rotatedSecondaryFoot.x,

    alignedPosition[1] +
      rotatedSecondaryFoot.y,

    alignedPosition[2] +
      rotatedSecondaryFoot.z,
  ];

  const secondaryFootError =
    supportEnabled
      ? Math.sqrt(
          Math.pow(
            secondaryFootWorld[0] -
              supportPlacement.targetX,
            2,
          ) +
          Math.pow(
            secondaryFootWorld[2] -
              supportPlacement.targetZ,
            2,
          ),
        )
      : 0;

  const primaryFootWorld:
    Point3D = supportEnabled
      ? [
          supportPlacement.targetX,
          0,
          supportPlacement.targetZ,
        ]
      : [
          0,
          0,
          0,
        ];

  const bodyKinematics =
    useMemo(
      () =>
        calculateBodyKinematics({
          dimensions,
          masses,
          pose: displayPose,

          pelvisPosition:
            movedPelvis,

          pelvisRotation:
            pelvisRotationDegrees,

          footHeight,
          shoulderHalfWidth,
          hipHalfWidth,
        }),
      [
        dimensions,
        masses,
        displayPose,
        movedPelvis[0],
        movedPelvis[1],
        movedPelvis[2],
        pelvisRotationDegrees[0],
        pelvisRotationDegrees[1],
        pelvisRotationDegrees[2],
        footHeight,
        shoulderHalfWidth,
        hipHalfWidth,
      ],
    );

  const centerOfMassLocal:
    Point3D =
      bodyKinematics
        .centerOfMass;


  const renderedLeftLeg =
    useMemo(
      () =>
        calculateRenderedLegJoints({
          hip: movedLeftHip,
          parentRotation:
            pelvisRotationDegrees,
          pose:
            displayPose.leftLeg,
          dimensions,
          footHeight,
        }),
      [
        movedLeftHip[0],
        movedLeftHip[1],
        movedLeftHip[2],
        pelvisRotationDegrees[0],
        pelvisRotationDegrees[1],
        pelvisRotationDegrees[2],
        displayPose.leftLeg,
        dimensions,
        footHeight,
      ],
    );

  const renderedRightLeg =
    useMemo(
      () =>
        calculateRenderedLegJoints({
          hip: movedRightHip,
          parentRotation:
            pelvisRotationDegrees,
          pose:
            displayPose.rightLeg,
          dimensions,
          footHeight,
        }),
      [
        movedRightHip[0],
        movedRightHip[1],
        movedRightHip[2],
        pelvisRotationDegrees[0],
        pelvisRotationDegrees[1],
        pelvisRotationDegrees[2],
        displayPose.rightLeg,
        dimensions,
        footHeight,
      ],
    );

  const coordinateComparisons =
    useMemo(
      () => {
        if (
          !showCoordinateDiagnostics
        ) {
          return [];
        }

        return [
        {
          id: "leftKnee",
          label: "左膝",
          rendered:
            renderedLeftLeg.knee,
          analyzed:
            bodyKinematics
              .joints.leftKnee,
        },

        {
          id: "leftAnkle",
          label: "左足首",
          rendered:
            renderedLeftLeg.ankle,
          analyzed:
            bodyKinematics
              .joints.leftAnkle,
        },

        {
          id: "leftFoot",
          label: "左足中心",
          rendered:
            renderedLeftLeg.foot,
          analyzed:
            bodyKinematics
              .joints.leftFoot,
        },

        {
          id: "rightKnee",
          label: "右膝",
          rendered:
            renderedRightLeg.knee,
          analyzed:
            bodyKinematics
              .joints.rightKnee,
        },

        {
          id: "rightAnkle",
          label: "右足首",
          rendered:
            renderedRightLeg.ankle,
          analyzed:
            bodyKinematics
              .joints.rightAnkle,
        },

        {
          id: "rightFoot",
          label: "右足中心",
          rendered:
            renderedRightLeg.foot,
          analyzed:
            bodyKinematics
              .joints.rightFoot,
        },
        ];
      },
      [
        showCoordinateDiagnostics,
        renderedLeftLeg,
        renderedRightLeg,
        bodyKinematics,
      ],
    );


  const supportReport =
    useMemo<SupportReport>(
      () => {
        const secondaryTargetX =
          supportEnabled
            ? supportPlacement
                .secondaryTargetX
            : 0;

        const secondaryTargetZ =
          supportEnabled
            ? supportPlacement
                .secondaryTargetZ
            : 0;

        const offsetX =
          secondaryFootWorld[0] -
          secondaryTargetX;

        const offsetZ =
          secondaryFootWorld[2] -
          secondaryTargetZ;

        const primaryFoot =
          !supportEnabled
            ? "none"
            : supportPlacement.mode ===
                "right" ||
              supportPlacement.mode ===
                "bothRightPriority"
              ? "right"
              : "left";

        return {
          primaryFoot,

          calculatedLeftFoot: [
            ...calculatedLeftFoot,
          ],

          calculatedRightFoot: [
            ...calculatedRightFoot,
          ],

          primaryFootWorld: [
            ...primaryFootWorld,
          ],

          secondaryFootWorld: [
            ...secondaryFootWorld,
          ],

          targetPosition: [
            supportEnabled
              ? supportPlacement
                  .secondaryTargetX
              : 0,

            0,

            supportEnabled
              ? supportPlacement
                  .secondaryTargetZ
              : 0,
          ],

          secondaryOffsetX:
            offsetX,

          secondaryOffsetZ:
            offsetZ,

          secondaryDistance:
            Math.sqrt(
              offsetX * offsetX +
              offsetZ * offsetZ,
            ),

          secondaryActualYawDeg:
            supportPlacement?.mode ===
              "bothRightPriority"
              ? bodyKinematics
                  .orientations
                  .leftFootYawDeg
              : bodyKinematics
                  .orientations
                  .rightFootYawDeg,

          secondaryTargetYawDeg:
            supportPlacement
              ?.secondaryTargetYawDeg ??
            0,

          secondaryYawErrorDeg:
            normalizeAngleDifference(
              (
                supportPlacement?.mode ===
                  "bothRightPriority"
                  ? bodyKinematics
                      .orientations
                      .leftFootYawDeg
                  : bodyKinematics
                      .orientations
                      .rightFootYawDeg
              ) -
                (
                  supportPlacement
                    ?.secondaryTargetYawDeg ??
                  0
                ),
            ),
        };
      },
      [
        supportEnabled,
        supportPlacement?.mode,
        supportPlacement?.targetX,
        supportPlacement?.targetZ,
        supportPlacement
          ?.secondaryTargetX,
        supportPlacement
          ?.secondaryTargetZ,
        calculatedLeftFoot[0],
        calculatedLeftFoot[1],
        calculatedLeftFoot[2],
        calculatedRightFoot[0],
        calculatedRightFoot[1],
        calculatedRightFoot[2],
        secondaryFootWorld[0],
        secondaryFootWorld[1],
        secondaryFootWorld[2],
        primaryFootWorld[0],
        primaryFootWorld[1],
        primaryFootWorld[2],
        bodyKinematics
          .orientations
          .leftFootYawDeg,
        bodyKinematics
          .orientations
          .rightFootYawDeg,
        supportPlacement
          ?.secondaryTargetYawDeg,
      ],
    );

  const previousSupportSignature =
    useRef<string>("");

  useEffect(() => {
    if (
      !supportEnabled ||
      !onSupportReport
    ) {
      previousSupportSignature.current =
        "";

      return;
    }

    const signature = [
      supportReport.primaryFoot,
      supportReport
        .primaryFootWorld[0],
      supportReport
        .primaryFootWorld[1],
      supportReport
        .primaryFootWorld[2],
      supportReport
        .secondaryFootWorld[0],
      supportReport
        .secondaryFootWorld[1],
      supportReport
        .secondaryFootWorld[2],
      supportReport
        .targetPosition[0],
      supportReport
        .targetPosition[1],
      supportReport
        .targetPosition[2],
      supportReport
        .secondaryOffsetX,
      supportReport
        .secondaryOffsetZ,
      supportReport
        .secondaryDistance,
      supportReport
        .secondaryActualYawDeg,
      supportReport
        .secondaryTargetYawDeg,
      supportReport
        .secondaryYawErrorDeg,
    ]
      .map((value) =>
        typeof value === "number"
          ? value.toFixed(6)
          : value,
      )
      .join("|");

    if (
      signature ===
      previousSupportSignature.current
    ) {
      return;
    }

    previousSupportSignature.current =
      signature;

    onSupportReport(
      supportReport,
    );
  }, [
    supportEnabled,
    supportReport,
    onSupportReport,
  ]);

  const centerOfMassWorld =
    useMemo<Point3D>(() => {
      const worldPoint =
        new THREE.Vector3(
          ...centerOfMassLocal,
        ).applyQuaternion(
          alignedRootQuaternion,
        );

      return [
        alignedPosition[0] +
          worldPoint.x,

        alignedPosition[1] +
          worldPoint.y,

        alignedPosition[2] +
          worldPoint.z,
      ];
    }, [
      centerOfMassLocal[0],
      centerOfMassLocal[1],
      centerOfMassLocal[2],
      alignedPosition[0],
      alignedPosition[1],
      alignedPosition[2],
      alignedRootQuaternion,
    ]);

  const transformPointToWorld = (
    point: Point3D,
  ): Point3D => {
    const transformed =
      new THREE.Vector3(
        ...point,
      ).applyQuaternion(
        alignedRootQuaternion,
      );

    return [
      alignedPosition[0] +
        transformed.x,

      alignedPosition[1] +
        transformed.y,

      alignedPosition[2] +
        transformed.z,
    ];
  };

  const leftSoleWorld =
    bodyKinematics
      .soleVertices.left.map(
        transformPointToWorld,
      );

  const rightSoleWorld =
    bodyKinematics
      .soleVertices.right.map(
        transformPointToWorld,
      );

  const soleContact =
    useMemo(
      () => {
        const leftGeometry =
          calculateSoleContactGeometry(
            leftSoleWorld,
            supportSurfaceY,
            contactTolerance,
          );

        const rightGeometry =
          calculateSoleContactGeometry(
            rightSoleWorld,
            supportSurfaceY,
            contactTolerance,
          );

        const leftIndices =
          leftGeometry
            .contactingVertexIndices;

        const rightIndices =
          rightGeometry
            .contactingVertexIndices;

        const leftType =
          classifyFootContact(
            "left",
            leftIndices,
          );

        const rightType =
          classifyFootContact(
            "right",
            rightIndices,
          );

        const left = {
          side:
            "left" as const,

          points: [
            ...leftGeometry
              .contactPoints,
          ],

          indices: [
            ...leftIndices,
          ],

          type:
            leftType,

          vertexCount:
            leftGeometry
              .contactingVertices
              .length,

          edgePointCount:
            leftGeometry
              .edgeIntersections
              .length,

          minimumDistance:
            leftGeometry
              .vertexMeasurements
              .length > 0
              ? Math.min(
                  ...leftGeometry
                    .vertexMeasurements
                    .map(
                      (measurement) =>
                        measurement
                          .absoluteDistance,
                    ),
                )
              : 0,

          maximumDistance:
            leftGeometry
              .vertexMeasurements
              .length > 0
              ? Math.max(
                  ...leftGeometry
                    .vertexMeasurements
                    .map(
                      (measurement) =>
                        measurement
                          .absoluteDistance,
                    ),
                )
              : 0,

          penetrationDepth:
            leftGeometry
              .penetrationDepth,
        };

        const right = {
          side:
            "right" as const,

          points: [
            ...rightGeometry
              .contactPoints,
          ],

          indices: [
            ...rightIndices,
          ],

          type:
            rightType,

          vertexCount:
            rightGeometry
              .contactingVertices
              .length,

          edgePointCount:
            rightGeometry
              .edgeIntersections
              .length,

          minimumDistance:
            rightGeometry
              .vertexMeasurements
              .length > 0
              ? Math.min(
                  ...rightGeometry
                    .vertexMeasurements
                    .map(
                      (measurement) =>
                        measurement
                          .absoluteDistance,
                    ),
                )
              : 0,

          maximumDistance:
            rightGeometry
              .vertexMeasurements
              .length > 0
              ? Math.max(
                  ...rightGeometry
                    .vertexMeasurements
                    .map(
                      (measurement) =>
                        measurement
                          .absoluteDistance,
                    ),
                )
              : 0,

          penetrationDepth:
            rightGeometry
              .penetrationDepth,
        };

        const mode =
          supportPlacement?.mode ??
          "none";

        const selectedPoints =
          mode === "left"
            ? left.points
            : mode === "right"
              ? right.points
              : mode === "none"
                ? []
                : [
                    ...left.points,
                    ...right.points,
                  ];

        const uniqueSelectedPoints =
          deduplicateContactPoints(
            selectedPoints,
          );

        const points2D =
          uniqueSelectedPoints.map(
            (point) => ({
              x: point[0],
              z: point[2],
            }),
          );

        const polygon =
          points2D.length >= 3
            ? convexHull(
                points2D,
              )
            : points2D;

        const type:
          BalanceReport[
            "contact"
          ]["type"] =
            points2D.length === 0
              ? "none"
              : points2D.length === 1
                ? "point"
                : points2D.length === 2
                  ? "line"
                  : "area";

        return {
          left,
          right,

          selectedPoints:
            uniqueSelectedPoints,

          polygon,
          type,

          totalVertexCount:
            left.vertexCount +
            right.vertexCount,

          totalContactPointCount:
            uniqueSelectedPoints.length,
        };
      },
      [
        leftSoleWorld,
        rightSoleWorld,
        supportPlacement?.mode,
        supportSurfaceY,
        contactTolerance,
      ],
    );

  const supportPolygon =
    soleContact.polygon;
  const supportBounds =
    useMemo<SupportBounds | null>(
      () => {
        if (
          supportPolygon.length <
          3
        ) {
          return null;
        }

        const xValues =
          supportPolygon.map(
            (point) => point.x,
          );

        const zValues =
          supportPolygon.map(
            (point) => point.z,
          );

        return {
          minimumX:
            Math.min(...xValues),

          maximumX:
            Math.max(...xValues),

          minimumZ:
            Math.min(...zValues),

          maximumZ:
            Math.max(...zValues),
        };
      },
      [
        supportPolygon,
      ],
    );

  const projectedCenterOfMass =
    useMemo<Point3D>(
      () => [
        centerOfMassWorld[0],
        0.115,
        centerOfMassWorld[2],
      ],
      [
        centerOfMassWorld[0],
        centerOfMassWorld[2],
      ],
    );

  const contactReport =
    useMemo<BalanceReport["contact"]>(
      () => ({
        activePoints:
          soleContact
            .selectedPoints.map(
              (point) => [
                point[0],
                point[1],
                point[2],
              ] as Point3D,
            ),

        leftPoints:
          soleContact
            .left.points.map(
              (point) => [
                point[0],
                point[1],
                point[2],
              ] as Point3D,
            ),

        rightPoints:
          soleContact
            .right.points.map(
              (point) => [
                point[0],
                point[1],
                point[2],
              ] as Point3D,
            ),

        leftVertexCount:
          soleContact
            .left.vertexCount,

        rightVertexCount:
          soleContact
            .right.vertexCount,

        totalVertexCount:
          soleContact
            .totalVertexCount,

        type:
          soleContact.type,

        left: {
          vertexCount:
            soleContact
              .left.vertexCount,

          edgePointCount:
            soleContact
              .left.edgePointCount,

          contactPointCount:
            soleContact
              .left.points.length,

          vertexIndices: [
            ...soleContact
              .left.indices,
          ],

          type:
            soleContact
              .left.type,

          minimumDistance:
            soleContact
              .left.minimumDistance,

          maximumDistance:
            soleContact
              .left.maximumDistance,

          penetrationDepth:
            soleContact
              .left.penetrationDepth,
        },

        right: {
          vertexCount:
            soleContact
              .right.vertexCount,

          edgePointCount:
            soleContact
              .right.edgePointCount,

          contactPointCount:
            soleContact
              .right.points.length,

          vertexIndices: [
            ...soleContact
              .right.indices,
          ],

          type:
            soleContact
              .right.type,

          minimumDistance:
            soleContact
              .right.minimumDistance,

          maximumDistance:
            soleContact
              .right.maximumDistance,

          penetrationDepth:
            soleContact
              .right.penetrationDepth,
        },
      }),
      [
        soleContact,
      ],
    );

  const balanceReport =
    useMemo<BalanceReport>(
      () => {
        if (!supportBounds) {
          return {
            centerOfMassLocal,
            centerOfMassWorld,
            projectedCenterOfMass,

            supportBounds: null,
            supportPolygon: [],

            contact:
              contactReport,

            verticalCorrection,
            supported: false,
            edgeDistance: 0,
          };
        }

        const projectedPoint = {
          x:
            projectedCenterOfMass[0],

          z:
            projectedCenterOfMass[2],
        };

        const supported =
          isPointInPolygon(
            projectedPoint,
            supportPolygon,
          );

        const edgeDistance =
          distanceToPolygonEdge(
            projectedPoint,
            supportPolygon,
          );

        return {
          centerOfMassLocal,
          centerOfMassWorld,
          projectedCenterOfMass,

          supportBounds,
          supportPolygon,

          contact:
            contactReport,

          verticalCorrection,
          supported,
          edgeDistance,
        };
      },
      [
        centerOfMassLocal,
        centerOfMassWorld,
        projectedCenterOfMass,
        supportBounds,
        supportPolygon,
        contactReport,
        verticalCorrection,
      ],
    );

  const previousBalanceSignature =
    useRef<string>("");

  useEffect(() => {
    if (!onBalanceReport) {
      return;
    }

    const signature = [
      balanceReport
        .centerOfMassWorld[0],
      balanceReport
        .centerOfMassWorld[1],
      balanceReport
        .centerOfMassWorld[2],
      balanceReport.supported
        ? 1
        : 0,
      balanceReport.edgeDistance,
      balanceReport.supportBounds
        ?.minimumX ?? 0,
      balanceReport.supportBounds
        ?.maximumX ?? 0,
      balanceReport.supportBounds
        ?.minimumZ ?? 0,
      balanceReport.supportBounds
        ?.maximumZ ?? 0,

      balanceReport
        .verticalCorrection,

      balanceReport.contact
        .leftVertexCount,

      balanceReport.contact
        .rightVertexCount,

      balanceReport.contact
        .left.edgePointCount,

      balanceReport.contact
        .right.edgePointCount,

      balanceReport.contact
        .left.penetrationDepth,

      balanceReport.contact
        .right.penetrationDepth,

      balanceReport.contact.type,

      ...balanceReport.contact
        .activePoints.flatMap(
          (point) => [
            point[0],
            point[1],
            point[2],
          ],
        ),

      balanceReport.contact
        .leftVertexCount,

      balanceReport.contact
        .rightVertexCount,

      balanceReport.contact.type,

      ...balanceReport.contact
        .activePoints.flatMap(
          (point) => [
            point[0],
            point[1],
            point[2],
          ],
        ),
    ]
      .map((value) =>
        Number(value).toFixed(6),
      )
      .join("|");

    if (
      signature ===
      previousBalanceSignature.current
    ) {
      return;
    }

    previousBalanceSignature.current =
      signature;

    onBalanceReport(
      balanceReport,
    );
  }, [
    balanceReport,
    onBalanceReport,
  ]);

  return (
    <group
      position={alignedPosition}
      rotation={alignedRotation}
      userData={{
        role,
        profile: {
          heightCm,
          weightKg,
        },
        dimensions,
        masses,
        kinematics: {
          joints:
            bodyKinematics.joints,

          segmentCenters:
            bodyKinematics
              .segmentCenters,

          centerOfMass:
            bodyKinematics
              .centerOfMass,
        },
        supportPlacement: {
          config: supportPlacement,
          calculatedLeftFoot,
          calculatedRightFoot,
          secondaryFootWorld,
          secondaryFootError,
        },
      }}
    >
      <CoordinateMismatchOverlay
        comparisons={
          coordinateComparisons
        }
        visible={
          showCoordinateDiagnostics
        }
      />

      <group
        position={movedPelvis}
        rotation={pelvisRotationRadians}
      >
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
            displayPose.spine
              .lowerRotation[0],
            displayPose.spine
              .lowerRotation[1],
            displayPose.spine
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
              displayPose.spine
                .upperRotation[0],
              displayPose.spine
                .upperRotation[1],
              displayPose.spine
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

      <ShoulderGirdle
        shoulderHalfWidth={
          shoulderHalfWidth
        }
        radius={armRadius * 0.72}
        color={upperBodyChainColor}
        highlighted={
          lowerSpineSelected ||
          upperSpineSelected
        }
      />

      <ArticulatedArm
        role={role}
        side="left"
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
        pose={displayPose.leftArm}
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
        pose={displayPose.rightArm}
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
                  displayPose.spine.neckRotation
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
        rotation={pelvisRotationRadians}
        scale={
          pelvisSelected
            ? 1.06
            : 1
        }
        castShadow
        receiveShadow
        onPointerDown={(event) => {
          event.stopPropagation();
          selectJoint("pelvis");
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
        <boxGeometry
          args={[
            dimensions.hipWidth,
            dimensions.pelvisHeight,
            0.2 * heightScale * thickness,
          ]}
        />
        <meshStandardMaterial
          color={
            pelvisSelected
              ? "#ff8c00"
              : color
          }
          emissive={
            pelvisSelected
              ? "#7a2f00"
              : "#000000"
          }
          emissiveIntensity={
            pelvisSelected
              ? 0.45
              : 0
          }
          roughness={0.7}
        />
      </mesh>



      <ArticulatedLeg
        role={role}
        side="left"
        hip={movedLeftHip}
        parentRotation={
          pelvisRotationRadians
        }
        grounded={false}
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
        pose={displayPose.leftLeg}
        onSelect={selectJoint}
        onPoseChange={() => {}}
      />

      <ArticulatedLeg
        role={role}
        side="right"
        hip={movedRightHip}
        parentRotation={
          pelvisRotationRadians
        }
        grounded={false}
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
        pose={displayPose.rightLeg}
        onSelect={selectJoint}
        onPoseChange={() => {}}
      />
    </group>
  );
}

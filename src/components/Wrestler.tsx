import {
  useEffect,
  useMemo,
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

type Point3D = [number, number, number];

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
  leftFootGrounded?: boolean;
  rightFootGrounded?: boolean;
  pelvisHeightOffset?: number;
  pelvisLateralOffset?: number;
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
  leftFootGrounded = true,
  rightFootGrounded = true,
  pelvisHeightOffset = 0,
  pelvisLateralOffset = 0,
  lowerSpineSideBend = 0,
  upperSpineSideBend = 0,
  pelvisTwist = 0,
  pelvisSideTilt = 0,
  pelvisForwardTilt = 0,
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
    onJointSelect?.(jointName);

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

  const requestedPelvisOffset: Point3D = [
    pelvisLateralOffset,
    pelvisHeightOffset,
    0,
  ];

  const initialFootAnchors =
    useMemo(
      () => ({
        left: [
          leftAnkle[0],
          0,
          0,
        ] as Point3D,

        right: [
          rightAnkle[0],
          0,
          0,
        ] as Point3D,
      }),
      [
        leftAnkle[0],
        rightAnkle[0],
      ],
    );

  const [
    leftFootAnchor,
    setLeftFootAnchor,
  ] = useState<Point3D>(
    initialFootAnchors.left,
  );

  const [
    rightFootAnchor,
    setRightFootAnchor,
  ] = useState<Point3D>(
    initialFootAnchors.right,
  );

  const ankleTargetY =
    footHeight +
    lowerLegRadius * 0.55;

  const maximumLegReach =
    dimensions.thighLength +
    dimensions.lowerLegLength -
    0.005;

  const minimumLegReach =
    Math.abs(
      dimensions.thighLength -
      dimensions.lowerLegLength,
    ) + 0.005;

  const isLegReachable = (
    hip: Point3D,
    footAnchor: Point3D,
  ) => {
    const dx =
      footAnchor[0] -
      hip[0];

    const dy =
      (
        footAnchor[1] +
        ankleTargetY
      ) -
      hip[1];

    const dz =
      footAnchor[2] -
      hip[2];

    const distance =
      Math.sqrt(
        dx * dx +
        dy * dy +
        dz * dz,
      );

    return (
      distance >=
        minimumLegReach &&
      distance <=
        maximumLegReach
    );
  };

  const isOffsetReachable = (
    offset: Point3D,
  ) => {
    const candidateLeftHip: Point3D = [
      leftHip[0] + offset[0],
      leftHip[1] + offset[1],
      leftHip[2] + offset[2],
    ];

    const candidateRightHip: Point3D = [
      rightHip[0] + offset[0],
      rightHip[1] + offset[1],
      rightHip[2] + offset[2],
    ];

    const leftReachable =
      !leftFootGrounded ||
      isLegReachable(
        candidateLeftHip,
        leftFootAnchor,
      );

    const rightReachable =
      !rightFootGrounded ||
      isLegReachable(
        candidateRightHip,
        rightFootAnchor,
      );

    return (
      leftReachable &&
      rightReachable
    );
  };

  /*
   * 要求された骨盤移動が脚の到達限界を超える場合、
   * 基準位置から要求位置までの線上で、
   * 接地中の全脚が届く最大位置を二分探索する。
   */
  const pelvisOffset =
    useMemo<Point3D>(() => {
      if (
        !leftFootGrounded &&
        !rightFootGrounded
      ) {
        return [
          ...requestedPelvisOffset,
        ];
      }

      if (
        isOffsetReachable(
          requestedPelvisOffset,
        )
      ) {
        return [
          ...requestedPelvisOffset,
        ];
      }

      let minimumScale = 0;
      let maximumScale = 1;

      for (
        let index = 0;
        index < 28;
        index += 1
      ) {
        const middleScale =
          (
            minimumScale +
            maximumScale
          ) / 2;

        const candidate: Point3D = [
          requestedPelvisOffset[0] *
            middleScale,
          requestedPelvisOffset[1] *
            middleScale,
          requestedPelvisOffset[2] *
            middleScale,
        ];

        if (
          isOffsetReachable(
            candidate,
          )
        ) {
          minimumScale =
            middleScale;
        } else {
          maximumScale =
            middleScale;
        }
      }

      return [
        requestedPelvisOffset[0] *
          minimumScale,
        requestedPelvisOffset[1] *
          minimumScale,
        requestedPelvisOffset[2] *
          minimumScale,
      ];
    }, [
      requestedPelvisOffset[0],
      requestedPelvisOffset[1],
      requestedPelvisOffset[2],
      leftFootGrounded,
      rightFootGrounded,
      leftHip[0],
      leftHip[1],
      leftHip[2],
      rightHip[0],
      rightHip[1],
      rightHip[2],
      leftFootAnchor[0],
      leftFootAnchor[1],
      leftFootAnchor[2],
      rightFootAnchor[0],
      rightFootAnchor[1],
      rightFootAnchor[2],
      ankleTargetY,
      minimumLegReach,
      maximumLegReach,
    ]);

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
        pelvisRotationRadians[0],
        pelvisRotationRadians[1],
        pelvisRotationRadians[2],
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

    setLeftFootAnchor(
      initialFootAnchors.left,
    );

    setRightFootAnchor(
      initialFootAnchors.right,
    );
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

  const calculatedLeftFoot =
    calculateFreeFootAnchor(
      movedLeftHip,
      displayPose.leftLeg,
      supportLegGeometry,
    );

  const calculatedRightFoot =
    calculateFreeFootAnchor(
      movedRightHip,
      displayPose.rightLeg,
      supportLegGeometry,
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

  const alignedPosition: Point3D =
    supportEnabled
      ? [
          supportPlacement.targetX -
            rotatedPrimaryFoot.x,

          position[1] -
            rotatedPrimaryFoot.y,

          supportPlacement.targetZ -
            rotatedPrimaryFoot.z,
        ]
      : position;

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
      ],
    );

  useEffect(() => {
    if (
      supportEnabled &&
      onSupportReport
    ) {
      onSupportReport(
        supportReport,
      );
    }
  }, [
    supportEnabled,
    supportReport,
    onSupportReport,
  ]);

  const centerOfMassLocal =
    useMemo<Point3D>(() => {
      const points = [
        {
          mass: masses.head,
          point: [
            movedPelvis[0],
            movedPelvis[1] +
              dimensions.torsoLength +
              dimensions.neckLength +
              dimensions.headRadius,
            movedPelvis[2],
          ] as Point3D,
        },

        {
          mass: masses.torso,
          point: [
            movedPelvis[0],
            movedPelvis[1] +
              dimensions.torsoLength *
                0.58,
            movedPelvis[2],
          ] as Point3D,
        },

        {
          mass: masses.pelvis,
          point: movedPelvis,
        },

        {
          mass:
            masses.leftUpperArm +
            masses.leftForearmAndHand,
          point: [
            movedPelvis[0] -
              shoulderHalfWidth -
              dimensions.upperArmLength *
                0.3,
            movedPelvis[1] +
              dimensions.torsoLength *
                0.72,
            movedPelvis[2],
          ] as Point3D,
        },

        {
          mass:
            masses.rightUpperArm +
            masses.rightForearmAndHand,
          point: [
            movedPelvis[0] +
              shoulderHalfWidth +
              dimensions.upperArmLength *
                0.3,
            movedPelvis[1] +
              dimensions.torsoLength *
                0.72,
            movedPelvis[2],
          ] as Point3D,
        },

        {
          mass:
            masses.leftThigh +
            masses.leftLowerLegAndFoot,
          point: [
            (
              movedLeftHip[0] +
              calculatedLeftFoot[0]
            ) / 2,
            (
              movedLeftHip[1] +
              calculatedLeftFoot[1]
            ) / 2,
            (
              movedLeftHip[2] +
              calculatedLeftFoot[2]
            ) / 2,
          ] as Point3D,
        },

        {
          mass:
            masses.rightThigh +
            masses.rightLowerLegAndFoot,
          point: [
            (
              movedRightHip[0] +
              calculatedRightFoot[0]
            ) / 2,
            (
              movedRightHip[1] +
              calculatedRightFoot[1]
            ) / 2,
            (
              movedRightHip[2] +
              calculatedRightFoot[2]
            ) / 2,
          ] as Point3D,
        },
      ];

      const totalMass =
        points.reduce(
          (
            total,
            item,
          ) =>
            total + item.mass,
          0,
        );

      if (totalMass <= 0) {
        return [
          0,
          0,
          0,
        ];
      }

      const weighted =
        points.reduce<Point3D>(
          (
            total,
            item,
          ): Point3D => [
            total[0] +
              item.point[0] *
              item.mass,

            total[1] +
              item.point[1] *
              item.mass,

            total[2] +
              item.point[2] *
              item.mass,
          ],
          [
            0,
            0,
            0,
          ],
        );

      return [
        weighted[0] / totalMass,
        weighted[1] / totalMass,
        weighted[2] / totalMass,
      ];
    }, [
      masses,
      movedPelvis[0],
      movedPelvis[1],
      movedPelvis[2],
      movedLeftHip[0],
      movedLeftHip[1],
      movedLeftHip[2],
      movedRightHip[0],
      movedRightHip[1],
      movedRightHip[2],
      calculatedLeftFoot[0],
      calculatedLeftFoot[1],
      calculatedLeftFoot[2],
      calculatedRightFoot[0],
      calculatedRightFoot[1],
      calculatedRightFoot[2],
      dimensions,
      shoulderHalfWidth,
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

  const supportBounds =
    useMemo<SupportBounds | null>(
      () => {
        if (!supportEnabled) {
          return null;
        }

        const footHalfWidth =
          dimensions.footWidth / 2;

        const footHalfLength =
          dimensions.footLength / 2;

        if (
          supportPlacement.mode ===
            "left" ||
          supportPlacement.mode ===
            "right"
        ) {
          return {
            minimumX:
              supportPlacement.targetX -
              footHalfWidth,

            maximumX:
              supportPlacement.targetX +
              footHalfWidth,

            minimumZ:
              supportPlacement.targetZ -
              footHalfLength,

            maximumZ:
              supportPlacement.targetZ +
              footHalfLength,
          };
        }

        return {
          minimumX:
            Math.min(
              supportPlacement.targetX,
              supportPlacement
                .secondaryTargetX,
            ) - footHalfWidth,

          maximumX:
            Math.max(
              supportPlacement.targetX,
              supportPlacement
                .secondaryTargetX,
            ) + footHalfWidth,

          minimumZ:
            Math.min(
              supportPlacement.targetZ,
              supportPlacement
                .secondaryTargetZ,
            ) - footHalfLength,

          maximumZ:
            Math.max(
              supportPlacement.targetZ,
              supportPlacement
                .secondaryTargetZ,
            ) + footHalfLength,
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
        dimensions.footWidth,
        dimensions.footLength,
      ],
    );

  const projectedCenterOfMass:
    Point3D = [
      centerOfMassWorld[0],
      0.115,
      centerOfMassWorld[2],
    ];

  const balanceReport =
    useMemo<BalanceReport>(() => {
      if (!supportBounds) {
        return {
          centerOfMassLocal,
          centerOfMassWorld,
          projectedCenterOfMass,
          supportBounds: null,
          supported: false,
          edgeDistance: 0,
        };
      }

      const insideX =
        projectedCenterOfMass[0] >=
          supportBounds.minimumX &&
        projectedCenterOfMass[0] <=
          supportBounds.maximumX;

      const insideZ =
        projectedCenterOfMass[2] >=
          supportBounds.minimumZ &&
        projectedCenterOfMass[2] <=
          supportBounds.maximumZ;

      const supported =
        insideX && insideZ;

      const edgeDistance =
        supported
          ? Math.min(
              projectedCenterOfMass[0] -
                supportBounds.minimumX,

              supportBounds.maximumX -
                projectedCenterOfMass[0],

              projectedCenterOfMass[2] -
                supportBounds.minimumZ,

              supportBounds.maximumZ -
                projectedCenterOfMass[2],
            )
          : 0;

      return {
        centerOfMassLocal,
        centerOfMassWorld,
        projectedCenterOfMass,
        supportBounds,
        supported,
        edgeDistance,
      };
    }, [
      centerOfMassLocal,
      centerOfMassWorld,
      projectedCenterOfMass,
      supportBounds,
    ]);

  useEffect(() => {
    onBalanceReport?.(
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
        supportPlacement: {
          config: supportPlacement,
          calculatedLeftFoot,
          calculatedRightFoot,
          secondaryFootWorld,
          secondaryFootError,
        },
      }}
    >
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



      <ArticulatedLeg
        role={role}
        side="left"
        hip={movedLeftHip}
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
        jointEditEnabled={false}
        pose={displayPose.leftLeg}
        onSelect={selectJoint}
        onPoseChange={() => {}}
      />

      <ArticulatedLeg
        role={role}
        side="right"
        hip={movedRightHip}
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
        jointEditEnabled={false}
        pose={displayPose.rightLeg}
        onSelect={selectJoint}
        onPoseChange={() => {}}
      />
    </group>
  );
}

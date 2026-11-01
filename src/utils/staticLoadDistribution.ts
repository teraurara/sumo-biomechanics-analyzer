import type {
  BalanceReport,
} from "../models/balanceReport";

import type {
  StaticFootLoad,
  StaticLoadReport,
} from "../models/staticLoadReport";

import type {
  Point3D,
} from "../models/wrestlerPose";

const STANDARD_GRAVITY =
  9.80665;

const MINIMUM_FOOT_SEPARATION =
  0.01;

const LARGE_RESIDUAL_THRESHOLD =
  0.1;

function clamp01(
  value: number,
): number {
  return Math.min(
    Math.max(value, 0),
    1,
  );
}

function averagePoint(
  points: Point3D[],
): Point3D | null {
  if (points.length === 0) {
    return null;
  }

  const sum =
    points.reduce<Point3D>(
      (
        total,
        point,
      ): Point3D => [
        total[0] + point[0],
        total[1] + point[1],
        total[2] + point[2],
      ],
      [0, 0, 0],
    );

  return [
    sum[0] / points.length,
    sum[1] / points.length,
    sum[2] / points.length,
  ];
}

function createZeroLoad(
  center: Point3D | null,
): StaticFootLoad {
  return {
    contact:
      center !== null,

    contactCenter:
      center,

    loadRatio: 0,
    equivalentMassKg: 0,
    verticalForceN: 0,
  };
}

function createFootLoad(
  center: Point3D,
  ratio: number,
  bodyMassKg: number,
  totalForceN: number,
): StaticFootLoad {
  const safeRatio =
    clamp01(ratio);

  return {
    contact: true,

    contactCenter:
      center,

    loadRatio:
      safeRatio,

    equivalentMassKg:
      bodyMassKg *
      safeRatio,

    verticalForceN:
      totalForceN *
      safeRatio,
  };
}

function createBaseReport(
  balanceReport: BalanceReport,
  bodyMassKg: number,
): StaticLoadReport {
  const safeMass =
    Number.isFinite(bodyMassKg)
      ? Math.max(bodyMassKg, 0)
      : 0;

  const totalForceN =
    safeMass *
    STANDARD_GRAVITY;

  const leftCenter =
    averagePoint(
      balanceReport
        .contact.leftPoints,
    );

  const rightCenter =
    averagePoint(
      balanceReport
        .contact.rightPoints,
    );

  return {
    status: "noContact",
    valid: false,

    bodyMassKg:
      safeMass,

    gravityMps2:
      STANDARD_GRAVITY,

    totalVerticalForceN:
      totalForceN,

    left:
      createZeroLoad(
        leftCenter,
      ),

    right:
      createZeroLoad(
        rightCenter,
      ),

    projectedCenterOfMass: [
      ...balanceReport
        .projectedCenterOfMass,
    ],

    reconstructedCenter: null,

    supportLineResidualM: 0,
    rawRightRatio: 0,
    clamped: false,

    message:
      "接触点がないため荷重配分を計算できません。",
  };
}

export function calculateStaticLoadDistribution(
  balanceReport: BalanceReport,
  bodyMassKg: number,
): StaticLoadReport {
  const report =
    createBaseReport(
      balanceReport,
      bodyMassKg,
    );

  const leftCenter =
    report.left
      .contactCenter;

  const rightCenter =
    report.right
      .contactCenter;

  const totalForce =
    report
      .totalVerticalForceN;

  if (
    leftCenter &&
    !rightCenter
  ) {
    return {
      ...report,

      status:
        "singleSupport",

      valid: true,

      left:
        createFootLoad(
          leftCenter,
          1,
          report.bodyMassKg,
          totalForce,
        ),

      message:
        "左足のみの接地として全荷重を左足へ配分しました。",
    };
  }

  if (
    rightCenter &&
    !leftCenter
  ) {
    return {
      ...report,

      status:
        "singleSupport",

      valid: true,

      right:
        createFootLoad(
          rightCenter,
          1,
          report.bodyMassKg,
          totalForce,
        ),

      message:
        "右足のみの接地として全荷重を右足へ配分しました。",
    };
  }

  if (
    !leftCenter ||
    !rightCenter
  ) {
    return report;
  }

  const dx =
    rightCenter[0] -
    leftCenter[0];

  const dz =
    rightCenter[2] -
    leftCenter[2];

  const lengthSquared =
    dx * dx +
    dz * dz;

  if (
    lengthSquared <
    MINIMUM_FOOT_SEPARATION *
    MINIMUM_FOOT_SEPARATION
  ) {
    return {
      ...report,

      status:
        "insufficientGeometry",

      message:
        "左右の接触中心が近すぎるため荷重配分を一意に求められません。",
    };
  }

  const centerOfMass =
    balanceReport
      .projectedCenterOfMass;

  /*
   * 重心投影を左右接触中心を結ぶ線へ射影する。
   *
   * t = 0:
   * 左接触中心
   *
   * t = 1:
   * 右接触中心
   */
  const rawRightRatio =
    (
      (
        centerOfMass[0] -
        leftCenter[0]
      ) *
        dx +
      (
        centerOfMass[2] -
        leftCenter[2]
      ) *
        dz
    ) /
    lengthSquared;

  const rightRatio =
    clamp01(
      rawRightRatio,
    );

  const leftRatio =
    1 -
    rightRatio;

  const reconstructedCenter:
    Point3D = [
      leftCenter[0] +
        dx *
        rightRatio,

      centerOfMass[1],

      leftCenter[2] +
        dz *
        rightRatio,
    ];

  const residual =
    Math.hypot(
      centerOfMass[0] -
        reconstructedCenter[0],

      centerOfMass[2] -
        reconstructedCenter[2],
    );

  const clamped =
    rawRightRatio !==
    rightRatio;

  const largeResidual =
    residual >
    LARGE_RESIDUAL_THRESHOLD;

  return {
    ...report,

    status:
      largeResidual
        ? "largeResidual"
        : "valid",

    /*
     * 残差が大きくても参考値は返す。
     * UI側で注意表示する。
     */
    valid: true,

    left:
      createFootLoad(
        leftCenter,
        leftRatio,
        report.bodyMassKg,
        totalForce,
      ),

    right:
      createFootLoad(
        rightCenter,
        rightRatio,
        report.bodyMassKg,
        totalForce,
      ),

    reconstructedCenter,

    supportLineResidualM:
      residual,

    rawRightRatio,

    clamped,

    message:
      largeResidual
        ? "重心投影が左右接触中心の荷重線から10cm以上離れています。鉛直反力のみの配分は参考値です。"
        : clamped
          ? "重心投影が左右接触中心の外側にあるため、荷重率を0〜100%へ制限しました。"
          : "左右接触中心と重心投影から鉛直荷重を配分しました。",
  };
}

import type {
  BalanceReport,
} from "../models/balanceReport";

import type {
  StaticLoadReport,
} from "../models/staticLoadReport";

import type {
  SubjectAnomaly,
  SubjectAnomalyReport,
} from "../models/subjectAnomalyReport";

import type {
  SupportMode,
} from "../models/supportPlacement";

interface SubjectAnomalyInput {
  balanceReport:
    BalanceReport | null;

  staticLoadReport:
    StaticLoadReport | null;

  supportMode:
    SupportMode;

  dohyoRadius: number;
}

const EXCESSIVE_PENETRATION_M =
  0.01;

const LARGE_LOAD_RESIDUAL_M =
  0.2;

const FORCE_BALANCE_TOLERANCE_N =
  1;

const LOAD_RATIO_TOLERANCE =
  0.001;

const DOHYO_MARGIN_M =
  0.01;

function isFiniteNumber(
  value: unknown,
): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value)
  );
}

function pointIsFinite(
  point: readonly number[],
): boolean {
  return (
    point.length >= 3 &&
    point.every(
      isFiniteNumber,
    )
  );
}

function horizontalRadius(
  point: readonly number[],
): number {
  return Math.hypot(
    point[0],
    point[2],
  );
}

function createReport(
  anomalies: SubjectAnomaly[],
): SubjectAnomalyReport {
  const errorCount =
    anomalies.filter(
      (item) =>
        item.severity === "error",
    ).length;

  const warningCount =
    anomalies.filter(
      (item) =>
        item.severity === "warning",
    ).length;

  const infoCount =
    anomalies.filter(
      (item) =>
        item.severity === "info",
    ).length;

  return {
    anomalies,
    errorCount,
    warningCount,
    infoCount,

    hasBlockingError:
      errorCount > 0,

    analysisAvailable:
      errorCount === 0,
  };
}

export function detectSubjectAnomalies({
  balanceReport,
  staticLoadReport,
  supportMode,
  dohyoRadius,
}: SubjectAnomalyInput): SubjectAnomalyReport {
  const anomalies:
    SubjectAnomaly[] = [];

  if (!balanceReport) {
    anomalies.push({
      id: "balance-report-missing",
      severity: "error",
      title: "重心解析結果なし",
      detail:
        "重心・足裏接触の解析結果が生成されていません。",
    });

    return createReport(
      anomalies,
    );
  }

  const essentialPoints = [
    balanceReport
      .centerOfMassLocal,

    balanceReport
      .centerOfMassWorld,

    balanceReport
      .projectedCenterOfMass,

    ...balanceReport
      .contact.leftPoints,

    ...balanceReport
      .contact.rightPoints,
  ];

  if (
    essentialPoints.some(
      (point) =>
        !pointIsFinite(point),
    )
  ) {
    anomalies.push({
      id: "non-finite-coordinate",
      severity: "error",
      title: "座標値が不正",
      detail:
        "NaNまたはInfinityを含む座標があります。力学解析を停止しました。",
    });
  }

  if (
    !isFiniteNumber(
      balanceReport
        .edgeDistance,
    ) ||
    !isFiniteNumber(
      balanceReport
        .verticalCorrection,
    )
  ) {
    anomalies.push({
      id: "non-finite-balance-value",
      severity: "error",
      title: "安定性値が不正",
      detail:
        "支持端距離または鉛直補正量が有限値ではありません。",
    });
  }

  const leftContact =
    balanceReport.contact
      .left.contactPointCount > 0;

  const rightContact =
    balanceReport.contact
      .right.contactPointCount > 0;

  if (
    supportMode !== "none" &&
    !leftContact &&
    !rightContact
  ) {
    anomalies.push({
      id: "support-without-contact",
      severity: "error",
      title: "支持足が非接地",
      detail:
        "支持条件が指定されていますが、左右とも土俵への接触点がありません。",
    });
  }

  if (
    supportMode === "left" &&
    !leftContact
  ) {
    anomalies.push({
      id: "left-support-not-contacting",
      severity: "error",
      title: "左支持足が非接地",
      detail:
        "左足支持が指定されていますが、左足の接触点が検出されません。",
    });
  }

  if (
    supportMode === "right" &&
    !rightContact
  ) {
    anomalies.push({
      id: "right-support-not-contacting",
      severity: "error",
      title: "右支持足が非接地",
      detail:
        "右足支持が指定されていますが、右足の接触点が検出されません。",
    });
  }

  if (
    (
      supportMode ===
        "bothLeftPriority" ||
      supportMode ===
        "bothRightPriority"
    ) &&
    (
      !leftContact ||
      !rightContact
    )
  ) {
    anomalies.push({
      id: "bilateral-support-incomplete",
      severity: "warning",
      title: "両足支持が不完全",
      detail:
        "両足支持が指定されていますが、片方の足に接触点がありません。実際の荷重計算は片足支持になります。",
    });
  }

  if (
    supportMode !== "none" &&
    balanceReport
      .contact.activePoints
      .length < 1
  ) {
    anomalies.push({
      id: "no-active-support-points",
      severity: "error",
      title: "有効支持点なし",
      detail:
        "現在の支持条件で採用できる足裏接触点がありません。",
    });
  }

  if (
    balanceReport
      .contact.activePoints
      .length < 3
  ) {
    anomalies.push({
      id: "support-area-insufficient",
      severity: "warning",
      title: "支持面が形成されていない",
      detail:
        "接触点が3点未満のため、面積を持つ支持基底面を形成できません。",
    });
  }

  const maximumPenetration =
    Math.max(
      balanceReport.contact.left
        .penetrationDepth,

      balanceReport.contact.right
        .penetrationDepth,
    );

  if (
    maximumPenetration >
    EXCESSIVE_PENETRATION_M
  ) {
    anomalies.push({
      id: "excessive-dohyo-penetration",
      severity: "error",
      title: "足部の過剰貫通",
      detail:
        `足裏が土俵面へ${(
          maximumPenetration *
          100
        ).toFixed(2)}cm貫通しています。`,
    });
  } else if (
    maximumPenetration >
    0.002
  ) {
    anomalies.push({
      id: "minor-dohyo-penetration",
      severity: "warning",
      title: "足部の軽微な貫通",
      detail:
        `足裏が土俵面へ${(
          maximumPenetration *
          100
        ).toFixed(2)}cm貫通しています。`,
    });
  }

  const outsideContactCount =
    balanceReport.contact
      .activePoints.filter(
        (point) =>
          horizontalRadius(point) >
          dohyoRadius +
            DOHYO_MARGIN_M,
      ).length;

  if (
    outsideContactCount > 0
  ) {
    anomalies.push({
      id: "contact-outside-dohyo",
      severity: "error",
      title: "支持点が土俵外",
      detail:
        `${outsideContactCount}個の接触点が土俵外にあります。`,
    });
  }

  if (
    horizontalRadius(
      balanceReport
        .projectedCenterOfMass,
    ) >
    dohyoRadius +
      DOHYO_MARGIN_M
  ) {
    anomalies.push({
      id: "com-outside-dohyo",
      severity: "warning",
      title: "重心投影が土俵外",
      detail:
        "全身重心の投影位置が土俵円の外側にあります。",
    });
  }

  if (!staticLoadReport) {
    anomalies.push({
      id: "static-load-missing",
      severity:
        supportMode === "none"
          ? "info"
          : "error",

      title: "静的荷重結果なし",
      detail:
        supportMode === "none"
          ? "支持なしのため地面反力を計算していません。"
          : "静的荷重配分を計算できません。",
    });

    return createReport(
      anomalies,
    );
  }

  if (
    !staticLoadReport.valid
  ) {
    anomalies.push({
      id: "static-load-invalid",
      severity: "error",
      title: "荷重配分が不成立",
      detail:
        staticLoadReport.message,
    });
  }

  if (
    staticLoadReport
      .supportLineResidualM >
    LARGE_LOAD_RESIDUAL_M
  ) {
    anomalies.push({
      id: "load-line-residual-large",
      severity: "warning",
      title: "荷重線残差が大きい",
      detail:
        `重心投影と荷重線の残差が${(
          staticLoadReport
            .supportLineResidualM *
          100
        ).toFixed(1)}cmです。鉛直反力のみの結果は参考値です。`,
    });
  }

  const sumForce =
    staticLoadReport.left
      .verticalForceN +
    staticLoadReport.right
      .verticalForceN;

  if (
    Math.abs(
      sumForce -
      staticLoadReport
        .totalVerticalForceN,
    ) >
    FORCE_BALANCE_TOLERANCE_N
  ) {
    anomalies.push({
      id: "vertical-force-imbalance",
      severity: "error",
      title: "鉛直力が不整合",
      detail:
        "左右の鉛直地面反力の合計が、体重による重力と一致しません。",
    });
  }

  const sumRatio =
    staticLoadReport.left
      .loadRatio +
    staticLoadReport.right
      .loadRatio;

  if (
    staticLoadReport.valid &&
    Math.abs(
      sumRatio - 1,
    ) >
    LOAD_RATIO_TOLERANCE
  ) {
    anomalies.push({
      id: "load-ratio-imbalance",
      severity: "error",
      title: "荷重率が不整合",
      detail:
        `左右荷重率の合計が${(
          sumRatio *
          100
        ).toFixed(2)}%です。`,
    });
  }

  if (
    anomalies.length === 0
  ) {
    anomalies.push({
      id: "subject-analysis-normal",
      severity: "info",
      title: "異常なし",
      detail:
        "現在の主体力士について、静的解析を妨げる異常は検出されませんでした。",
    });
  }

  return createReport(
    anomalies,
  );
}

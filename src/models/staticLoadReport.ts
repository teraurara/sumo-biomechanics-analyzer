import type {
  Point3D,
} from "./wrestlerPose";

export interface StaticFootLoad {
  contact: boolean;

  contactCenter:
    Point3D | null;

  loadRatio: number;
  equivalentMassKg: number;
  verticalForceN: number;
}

export type StaticLoadStatus =
  | "valid"
  | "singleSupport"
  | "noContact"
  | "insufficientGeometry"
  | "largeResidual";

export interface StaticLoadReport {
  status: StaticLoadStatus;
  valid: boolean;

  bodyMassKg: number;
  gravityMps2: number;
  totalVerticalForceN: number;

  left: StaticFootLoad;
  right: StaticFootLoad;

  projectedCenterOfMass:
    Point3D;

  reconstructedCenter:
    Point3D | null;

  supportLineResidualM: number;
  rawRightRatio: number;
  clamped: boolean;

  message: string;
}

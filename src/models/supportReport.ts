import type {
  Point3D,
} from "./wrestlerPose";

export interface SupportReport {
  primaryFoot:
    | "left"
    | "right"
    | "none";

  calculatedLeftFoot: Point3D;
  calculatedRightFoot: Point3D;

  primaryFootWorld: Point3D;
  secondaryFootWorld: Point3D;

  targetPosition: Point3D;

  secondaryOffsetX: number;
  secondaryOffsetZ: number;
  secondaryDistance: number;

  secondaryActualYawDeg: number;
  secondaryTargetYawDeg: number;
  secondaryYawErrorDeg: number;
}

import type {
  Point3D,
} from "./wrestlerPose";

export interface SupportBounds {
  minimumX: number;
  maximumX: number;
  minimumZ: number;
  maximumZ: number;
}

export interface BalanceReport {
  centerOfMassLocal: Point3D;
  centerOfMassWorld: Point3D;
  projectedCenterOfMass: Point3D;

  supportBounds:
    | SupportBounds
    | null;

  supportPolygon: Array<{
    x: number;
    z: number;
  }>;

  contact: {
    leftVertexCount: number;
    rightVertexCount: number;
    totalVertexCount: number;
    type:
      | "none"
      | "point"
      | "line"
      | "area";
  };

  supported: boolean;
  edgeDistance: number;
}

import type {
  Point3D,
} from "./wrestlerPose";

export interface SupportBounds {
  minimumX: number;
  maximumX: number;
  minimumZ: number;
  maximumZ: number;
}

export type FootContactType =
  | "none"
  | "point"
  | "toe"
  | "heel"
  | "medialEdge"
  | "lateralEdge"
  | "partialArea"
  | "fullSole";

export interface FootContactReport {
  vertexCount: number;
  vertexIndices: number[];
  type: FootContactType;
  minimumDistance: number;
  maximumDistance: number;
  edgePointCount: number;
  contactPointCount: number;
  penetrationDepth: number;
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
    activePoints: Point3D[];
    leftPoints: Point3D[];
    rightPoints: Point3D[];

    leftVertexCount: number;
    rightVertexCount: number;
    totalVertexCount: number;

    type:
      | "none"
      | "point"
      | "line"
      | "area";

    left: FootContactReport;
    right: FootContactReport;
  };

  verticalCorrection: number;
  supported: boolean;
  edgeDistance: number;
}

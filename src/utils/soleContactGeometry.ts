import type {
  Point3D,
} from "../models/wrestlerPose";

export type ContactDimension =
  | "none"
  | "point"
  | "line"
  | "area";

export interface SoleVertexMeasurement {
  index: number;
  point: Point3D;

  signedDistance: number;
  absoluteDistance: number;

  contacting: boolean;
  penetrating: boolean;
}

export interface SoleContactGeometry {
  vertexMeasurements:
    SoleVertexMeasurement[];

  contactingVertexIndices:
    number[];

  contactingVertices:
    Point3D[];

  edgeIntersections:
    Point3D[];

  contactPoints:
    Point3D[];

  minimumY: number;
  maximumY: number;

  penetrationDepth: number;
  verticalCorrection: number;

  contactDimension:
    ContactDimension;
}

/*
 * 足裏頂点の順序:
 *
 * 0 = 踵・ローカル左
 * 1 = 踵・ローカル右
 * 2 = つま先・ローカル右
 * 3 = つま先・ローカル左
 */
const SOLE_EDGE_INDICES:
  ReadonlyArray<
    readonly [number, number]
  > = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
  ];

function pointDistance(
  first: Point3D,
  second: Point3D,
): number {
  return Math.hypot(
    first[0] - second[0],
    first[1] - second[1],
    first[2] - second[2],
  );
}

function clonePoint(
  point: Point3D,
): Point3D {
  return [
    point[0],
    point[1],
    point[2],
  ];
}

export function deduplicateContactPoints(
  points: Point3D[],
  tolerance = 0.0005,
): Point3D[] {
  const uniquePoints:
    Point3D[] = [];

  for (const point of points) {
    const duplicate =
      uniquePoints.some(
        (existingPoint) =>
          pointDistance(
            point,
            existingPoint,
          ) <= tolerance,
      );

    if (!duplicate) {
      uniquePoints.push(
        clonePoint(point),
      );
    }
  }

  return uniquePoints;
}

function interpolatePlaneIntersection(
  start: Point3D,
  end: Point3D,
  surfaceY: number,
): Point3D | null {
  const deltaY =
    end[1] - start[1];

  if (
    Math.abs(deltaY) <
    0.000001
  ) {
    return null;
  }

  const ratio =
    (
      surfaceY -
      start[1]
    ) /
    deltaY;

  if (
    ratio < 0 ||
    ratio > 1
  ) {
    return null;
  }

  return [
    start[0] +
      (
        end[0] -
        start[0]
      ) *
      ratio,

    surfaceY,

    start[2] +
      (
        end[2] -
        start[2]
      ) *
      ratio,
  ];
}

export function calculateSoleEdgeIntersections(
  vertices: Point3D[],
  surfaceY: number,
  contactTolerance: number,
): Point3D[] {
  if (vertices.length !== 4) {
    return [];
  }

  const intersections:
    Point3D[] = [];

  for (
    const [
      startIndex,
      endIndex,
    ] of SOLE_EDGE_INDICES
  ) {
    const start =
      vertices[startIndex];

    const end =
      vertices[endIndex];

    const startDistance =
      start[1] - surfaceY;

    const endDistance =
      end[1] - surfaceY;

    const startNearSurface =
      Math.abs(
        startDistance,
      ) <= contactTolerance;

    const endNearSurface =
      Math.abs(
        endDistance,
      ) <= contactTolerance;

    /*
     * 辺の両端が接触許容範囲内なら、
     * その辺全体を線接触候補として扱う。
     */
    if (
      startNearSurface &&
      endNearSurface
    ) {
      intersections.push(
        [
          start[0],
          surfaceY,
          start[2],
        ],
        [
          end[0],
          surfaceY,
          end[2],
        ],
      );

      continue;
    }

    /*
     * 端点が土俵面の上下に分かれている場合、
     * 辺が土俵面を横切っている。
     */
    const crossesSurface =
      (
        startDistance < 0 &&
        endDistance > 0
      ) ||
      (
        startDistance > 0 &&
        endDistance < 0
      );

    if (!crossesSurface) {
      continue;
    }

    const intersection =
      interpolatePlaneIntersection(
        start,
        end,
        surfaceY,
      );

    if (intersection) {
      intersections.push(
        intersection,
      );
    }
  }

  return deduplicateContactPoints(
    intersections,
  );
}

function classifyDimension(
  points: Point3D[],
): ContactDimension {
  if (points.length === 0) {
    return "none";
  }

  if (points.length === 1) {
    return "point";
  }

  if (points.length === 2) {
    return "line";
  }

  return "area";
}

export function calculateSoleContactGeometry(
  vertices: Point3D[],
  surfaceY: number,
  contactTolerance: number,
): SoleContactGeometry {
  const safeTolerance =
    Math.max(
      0,
      Number.isFinite(
        contactTolerance,
      )
        ? contactTolerance
        : 0,
    );

  if (vertices.length === 0) {
    return {
      vertexMeasurements: [],
      contactingVertexIndices: [],
      contactingVertices: [],
      edgeIntersections: [],
      contactPoints: [],

      minimumY:
        surfaceY,

      maximumY:
        surfaceY,

      penetrationDepth: 0,
      verticalCorrection: 0,

      contactDimension:
        "none",
    };
  }

  const vertexMeasurements =
    vertices.map(
      (
        point,
        index,
      ): SoleVertexMeasurement => {
        const signedDistance =
          point[1] -
          surfaceY;

        return {
          index,

          point:
            clonePoint(point),

          signedDistance,

          absoluteDistance:
            Math.abs(
              signedDistance,
            ),

          contacting:
            Math.abs(
              signedDistance,
            ) <= safeTolerance,

          penetrating:
            signedDistance < 0,
        };
      },
    );

  const contactingMeasurements =
    vertexMeasurements.filter(
      (measurement) =>
        measurement.contacting,
    );

  const contactingVertexIndices =
    contactingMeasurements.map(
      (measurement) =>
        measurement.index,
    );

  /*
   * 接触頂点は表示・支持基底面用として
   * 土俵表面へ投影する。
   */
  const contactingVertices =
    contactingMeasurements.map(
      (measurement): Point3D => [
        measurement.point[0],
        surfaceY,
        measurement.point[2],
      ],
    );

  const edgeIntersections =
    calculateSoleEdgeIntersections(
      vertices,
      surfaceY,
      safeTolerance,
    );

  const contactPoints =
    deduplicateContactPoints([
      ...contactingVertices,
      ...edgeIntersections,
    ]);

  const yValues =
    vertices.map(
      (point) =>
        point[1],
    );

  const minimumY =
    Math.min(
      ...yValues,
    );

  const maximumY =
    Math.max(
      ...yValues,
    );

  const penetrationDepth =
    Math.max(
      0,
      surfaceY -
        minimumY,
    );

  /*
   * この値を力士ルートのYへ加えると、
   * 足裏最小Yが土俵上面へ一致する。
   *
   * 支持足の選択は呼び出し側で行う。
   */
  const verticalCorrection =
    surfaceY -
    minimumY;

  return {
    vertexMeasurements,
    contactingVertexIndices,
    contactingVertices,
    edgeIntersections,
    contactPoints,

    minimumY,
    maximumY,

    penetrationDepth,
    verticalCorrection,

    contactDimension:
      classifyDimension(
        contactPoints,
      ),
  };
}

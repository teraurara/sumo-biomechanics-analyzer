export interface Point2D {
  x: number;
  z: number;
}

interface FootRectangleOptions {
  centerX: number;
  centerZ: number;
  width: number;
  length: number;
  yawDeg: number;
}

function cross(
  origin: Point2D,
  first: Point2D,
  second: Point2D,
): number {
  return (
    (
      first.x - origin.x
    ) *
    (
      second.z - origin.z
    ) -
    (
      first.z - origin.z
    ) *
    (
      second.x - origin.x
    )
  );
}

export function createFootRectangle({
  centerX,
  centerZ,
  width,
  length,
  yawDeg,
}: FootRectangleOptions): Point2D[] {
  const halfWidth =
    width / 2;

  const halfLength =
    length / 2;

  const radians =
    yawDeg * Math.PI / 180;

  const cosine =
    Math.cos(radians);

  const sine =
    Math.sin(radians);

  const localCorners: Point2D[] = [
    {
      x: -halfWidth,
      z: -halfLength,
    },
    {
      x: halfWidth,
      z: -halfLength,
    },
    {
      x: halfWidth,
      z: halfLength,
    },
    {
      x: -halfWidth,
      z: halfLength,
    },
  ];

  return localCorners.map(
    (corner) => ({
      x:
        centerX +
        corner.x * cosine +
        corner.z * sine,

      z:
        centerZ -
        corner.x * sine +
        corner.z * cosine,
    }),
  );
}

export function convexHull(
  points: Point2D[],
): Point2D[] {
  if (points.length <= 3) {
    return [...points];
  }

  const sorted = [
    ...points,
  ].sort(
    (first, second) =>
      first.x === second.x
        ? first.z - second.z
        : first.x - second.x,
  );

  const lower: Point2D[] = [];

  for (const point of sorted) {
    while (
      lower.length >= 2 &&
      cross(
        lower[lower.length - 2],
        lower[lower.length - 1],
        point,
      ) <= 0
    ) {
      lower.pop();
    }

    lower.push(point);
  }

  const upper: Point2D[] = [];

  for (
    let index =
      sorted.length - 1;
    index >= 0;
    index -= 1
  ) {
    const point =
      sorted[index];

    while (
      upper.length >= 2 &&
      cross(
        upper[upper.length - 2],
        upper[upper.length - 1],
        point,
      ) <= 0
    ) {
      upper.pop();
    }

    upper.push(point);
  }

  lower.pop();
  upper.pop();

  return [
    ...lower,
    ...upper,
  ];
}

export function isPointInPolygon(
  point: Point2D,
  polygon: Point2D[],
): boolean {
  if (polygon.length < 3) {
    return false;
  }

  let inside = false;

  for (
    let current = 0,
      previous =
        polygon.length - 1;
    current < polygon.length;
    previous = current,
      current += 1
  ) {
    const first =
      polygon[current];

    const second =
      polygon[previous];

    const intersects =
      (
        first.z > point.z
      ) !==
      (
        second.z > point.z
      ) &&
      point.x <
        (
          (
            second.x - first.x
          ) *
          (
            point.z - first.z
          )
        ) /
          (
            second.z -
              first.z
          ) +
        first.x;

    if (intersects) {
      inside = !inside;
    }
  }

  return inside;
}

function distanceToSegment(
  point: Point2D,
  start: Point2D,
  end: Point2D,
): number {
  const dx =
    end.x - start.x;

  const dz =
    end.z - start.z;

  const lengthSquared =
    dx * dx + dz * dz;

  if (lengthSquared <= 0.000001) {
    return Math.hypot(
      point.x - start.x,
      point.z - start.z,
    );
  }

  const projection =
    (
      (
        point.x - start.x
      ) *
        dx +
      (
        point.z - start.z
      ) *
        dz
    ) /
    lengthSquared;

  const clampedProjection =
    Math.min(
      Math.max(
        projection,
        0,
      ),
      1,
    );

  const closestX =
    start.x +
    clampedProjection * dx;

  const closestZ =
    start.z +
    clampedProjection * dz;

  return Math.hypot(
    point.x - closestX,
    point.z - closestZ,
  );
}

export function distanceToPolygonEdge(
  point: Point2D,
  polygon: Point2D[],
): number {
  if (polygon.length < 2) {
    return 0;
  }

  let minimum =
    Number.POSITIVE_INFINITY;

  for (
    let index = 0;
    index < polygon.length;
    index += 1
  ) {
    const nextIndex =
      (
        index + 1
      ) % polygon.length;

    minimum = Math.min(
      minimum,
      distanceToSegment(
        point,
        polygon[index],
        polygon[nextIndex],
      ),
    );
  }

  return Number.isFinite(minimum)
    ? minimum
    : 0;
}

export type SupportMode =
  | "none"
  | "left"
  | "right"
  | "bothLeftPriority"
  | "bothRightPriority";

export interface SupportPlacement {
  mode: SupportMode;

  targetX: number;
  targetZ: number;
  targetYawDeg: number;

  secondaryTargetX: number;
  secondaryTargetZ: number;
  secondaryTargetYawDeg: number;
}

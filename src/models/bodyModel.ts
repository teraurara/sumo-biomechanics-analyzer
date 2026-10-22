export interface BodyProfile {
  heightCm: number;
  weightKg: number;
}

export interface BodyDimensions {
  heightM: number;
  headRadius: number;
  neckLength: number;
  torsoLength: number;
  pelvisHeight: number;
  shoulderWidth: number;
  hipWidth: number;
  upperArmLength: number;
  forearmLength: number;
  handLength: number;
  thighLength: number;
  lowerLegLength: number;
  footLength: number;
  footWidth: number;
  bodyThicknessScale: number;
}

export interface BodyMassDistribution {
  head: number;
  torso: number;
  pelvis: number;
  leftUpperArm: number;
  rightUpperArm: number;
  leftForearmAndHand: number;
  rightForearmAndHand: number;
  leftThigh: number;
  rightThigh: number;
  leftLowerLegAndFoot: number;
  rightLowerLegAndFoot: number;
}

const clamp = (
  value: number,
  minimum: number,
  maximum: number,
) => Math.min(Math.max(value, minimum), maximum);

export function createBodyDimensions(
  profile: BodyProfile,
): BodyDimensions {
  const heightCm = clamp(profile.heightCm, 140, 230);
  const weightKg = clamp(profile.weightKg, 40, 300);

  const heightM = heightCm / 100;

  /*
   * 基準体格：
   * 身長180cm、体重120kg。
   *
   * 長さは身長比で生成する。
   * 太さは体重と身長から求めた体格係数で補正する。
   */
  const heightScale = heightCm / 180;
  const expectedWeight = 120 * Math.pow(heightScale, 3);

  const bodyThicknessScale = clamp(
    Math.sqrt(weightKg / expectedWeight),
    0.72,
    1.55,
  );

  return {
    heightM,
    headRadius: 0.135 * heightScale,
    neckLength: 0.09 * heightScale,
    torsoLength: 0.46 * heightScale,
    pelvisHeight: 0.2 * heightScale,
    shoulderWidth: 0.48 * heightScale * bodyThicknessScale,
    hipWidth: 0.32 * heightScale * bodyThicknessScale,
    upperArmLength: 0.29 * heightScale,
    forearmLength: 0.25 * heightScale,
    handLength: 0.11 * heightScale,
    thighLength: 0.43 * heightScale,
    lowerLegLength: 0.42 * heightScale,
    footLength: 0.29 * heightScale,
    footWidth: 0.14 * heightScale * bodyThicknessScale,
    bodyThicknessScale,
  };
}

export function createMassDistribution(
  profile: BodyProfile,
): BodyMassDistribution {
  const weight = clamp(profile.weightKg, 40, 300);

  /*
   * v1の暫定比例配分。
   * 合計が体重と一致するように設定する。
   *
   * 今後、相撲選手向けの実測値や別モデルへ
   * 差し替えられるよう独立関数にしている。
   */
  return {
    head: weight * 0.08,
    torso: weight * 0.36,
    pelvis: weight * 0.14,
    leftUpperArm: weight * 0.03,
    rightUpperArm: weight * 0.03,
    leftForearmAndHand: weight * 0.025,
    rightForearmAndHand: weight * 0.025,
    leftThigh: weight * 0.09,
    rightThigh: weight * 0.09,
    leftLowerLegAndFoot: weight * 0.065,
    rightLowerLegAndFoot: weight * 0.065,
  };
}

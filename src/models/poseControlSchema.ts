const angle = (
  value: number,
  label: string,
) => ({
  value,
  min: -180,
  max: 180,
  step: 1,
  label,
});

const flexion = (
  value: number,
  label: string,
) => ({
  value,
  min: 0,
  max: 180,
  step: 1,
  label,
});

export const POSE_CONTROL_SCHEMA = {
  lowerSpineFlexion:
    angle(
      0,
      "体幹基部 前後屈",
    ),

  lowerSpineSideBend:
    angle(
      0,
      "体幹基部 側屈",
    ),

  lowerSpineTwist:
    angle(
      0,
      "体幹基部 回旋",
    ),

  upperSpineFlexion:
    angle(
      0,
      "上部体幹 前後屈",
    ),

  upperSpineSideBend:
    angle(
      0,
      "上部体幹 側屈",
    ),

  upperSpineTwist:
    angle(
      0,
      "上部体幹 回旋",
    ),

  neckFlexion:
    angle(
      0,
      "首 前後屈",
    ),

  neckSideBend:
    angle(
      0,
      "首 側屈",
    ),

  neckTwist:
    angle(
      0,
      "首 回旋",
    ),

  leftShoulderFlexion:
    angle(
      10,
      "左肩 屈曲",
    ),

  leftShoulderAbduction:
    angle(
      0,
      "左肩 外転",
    ),

  leftShoulderRotation:
    angle(
      0,
      "左肩 内外旋",
    ),

  leftElbowFlexion:
    flexion(
      15,
      "左肘 屈曲",
    ),

  leftForearmRotation:
    angle(
      0,
      "左前腕 回内外",
    ),

  leftWristFlexion:
    angle(
      0,
      "左手首 掌背屈",
    ),

  leftWristDeviation:
    angle(
      0,
      "左手首 橈尺屈",
    ),

  rightShoulderFlexion:
    angle(
      10,
      "右肩 屈曲",
    ),

  rightShoulderAbduction:
    angle(
      0,
      "右肩 外転",
    ),

  rightShoulderRotation:
    angle(
      0,
      "右肩 内外旋",
    ),

  rightElbowFlexion:
    flexion(
      15,
      "右肘 屈曲",
    ),

  rightForearmRotation:
    angle(
      0,
      "右前腕 回内外",
    ),

  rightWristFlexion:
    angle(
      0,
      "右手首 掌背屈",
    ),

  rightWristDeviation:
    angle(
      0,
      "右手首 橈尺屈",
    ),

  leftHipFlexion:
    angle(
      0,
      "左股関節 屈曲",
    ),

  leftHipAbduction:
    angle(
      0,
      "左股関節 外転",
    ),

  leftHipRotation:
    angle(
      0,
      "左股関節 内外旋",
    ),

  leftKneeFlexion:
    flexion(
      0,
      "左膝 屈曲",
    ),

  leftAnkleFlexion:
    angle(
      0,
      "左足首 底背屈",
    ),

  leftAnkleInversion:
    angle(
      0,
      "左足首 内外反",
    ),

  leftFootRotation:
    angle(
      0,
      "左足部 内外旋",
    ),

  rightHipFlexion:
    angle(
      0,
      "右股関節 屈曲",
    ),

  rightHipAbduction:
    angle(
      0,
      "右股関節 外転",
    ),

  rightHipRotation:
    angle(
      0,
      "右股関節 内外旋",
    ),

  rightKneeFlexion:
    flexion(
      0,
      "右膝 屈曲",
    ),

  rightAnkleFlexion:
    angle(
      0,
      "右足首 底背屈",
    ),

  rightAnkleInversion:
    angle(
      0,
      "右足首 内外反",
    ),

  rightFootRotation:
    angle(
      0,
      "右足部 内外旋",
    ),

  supportMode: {
    value: "left",
    options: {
      "支持なし": "none",
      "左足支持": "left",
      "右足支持": "right",
      "両足・左優先":
        "bothLeftPriority",
      "両足・右優先":
        "bothRightPriority",
    },
    label: "支持条件",
  },

  supportFootX: {
    value: 0,
    min: -2,
    max: 2,
    step: 0.01,
    label: "支持足 X m",
  },

  supportFootZ: {
    value: 0,
    min: -2,
    max: 2,
    step: 0.01,
    label: "支持足 Z m",
  },

  supportFootYaw: {
    value: 0,
    min: -180,
    max: 180,
    step: 1,
    label: "支持足 向き",
  },

  secondarySupportFootX: {
    value: 0.65,
    min: -2,
    max: 2,
    step: 0.01,
    label: "反対足 目標X m",
  },

  secondarySupportFootZ: {
    value: 0,
    min: -2,
    max: 2,
    step: 0.01,
    label: "反対足 目標Z m",
  },

  secondarySupportFootYaw: {
    value: 0,
    min: -180,
    max: 180,
    step: 1,
    label: "反対足 向き deg",
  },
};

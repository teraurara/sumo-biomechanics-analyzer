import {
  DEFAULT_POSE_PARAMETERS,
  type PoseParameters,
} from "./poseParameters";

export type WrestlerEditorTarget =
  | "subject"
  | "object";

export interface WrestlerProfileState {
  heightCm: number;
  weightKg: number;
}

export interface WrestlerPelvisState {
  pelvisHeightOffset: number;
  pelvisLateralOffset: number;
  pelvisForwardOffset: number;

  pelvisForwardTilt: number;
  pelvisSideTilt: number;
  pelvisTwist: number;

  lowerSpineSideBend: number;
  upperSpineSideBend: number;
}

export interface WrestlerEditorState {
  profile:
    WrestlerProfileState;

  poseParameters:
    PoseParameters;

  pelvis:
    WrestlerPelvisState;

  contactToleranceCm:
    number;
}

export const DEFAULT_WRESTLER_PELVIS_STATE:
  WrestlerPelvisState = {
    pelvisHeightOffset: 0,
    pelvisLateralOffset: 0,
    pelvisForwardOffset: 0,

    pelvisForwardTilt: 0,
    pelvisSideTilt: 0,
    pelvisTwist: 0,

    lowerSpineSideBend: 0,
    upperSpineSideBend: 0,
  };

function clonePoseParameters(
  source: PoseParameters,
): PoseParameters {
  return {
    ...source,
  };
}

function clonePelvisState(
  source: WrestlerPelvisState,
): WrestlerPelvisState {
  return {
    ...source,
  };
}

export function createDefaultWrestlerEditorState(
  target:
    WrestlerEditorTarget,
): WrestlerEditorState {
  /*
   * 現在は主体・客体で同じ初期値を使う。
   * 将来、役割別初期値へ拡張できるよう
   * target引数は維持する。
   */
  void target;
  return {
    profile: {
      heightCm: 180,
      weightKg: 120,
    },

    poseParameters:
      clonePoseParameters(
        DEFAULT_POSE_PARAMETERS,
      ),

    pelvis:
      clonePelvisState(
        DEFAULT_WRESTLER_PELVIS_STATE,
      ),

    contactToleranceCm:
      1.5,
  };
}

export function patchWrestlerProfile(
  current:
    WrestlerEditorState,

  patch:
    Partial<WrestlerProfileState>,
): WrestlerEditorState {
  const heightCm =
    Number.isFinite(
      patch.heightCm,
    )
      ? Math.min(
          Math.max(
            patch.heightCm ??
              current.profile
                .heightCm,
            140,
          ),
          230,
        )
      : current.profile
          .heightCm;

  const weightKg =
    Number.isFinite(
      patch.weightKg,
    )
      ? Math.min(
          Math.max(
            patch.weightKg ??
              current.profile
                .weightKg,
            40,
          ),
          300,
        )
      : current.profile
          .weightKg;

  return {
    ...current,

    profile: {
      heightCm,
      weightKg,
    },
  };
}

export function patchWrestlerPose(
  current:
    WrestlerEditorState,

  patch:
    Partial<PoseParameters>,
): WrestlerEditorState {
  return {
    ...current,

    poseParameters: {
      ...current.poseParameters,
      ...patch,
    },
  };
}

export function patchWrestlerPelvis(
  current:
    WrestlerEditorState,

  patch:
    Partial<WrestlerPelvisState>,
): WrestlerEditorState {
  return {
    ...current,

    pelvis: {
      ...current.pelvis,
      ...patch,
    },
  };
}

export function setWrestlerContactTolerance(
  current:
    WrestlerEditorState,

  contactToleranceCm:
    number,
): WrestlerEditorState {
  const safeValue =
    Number.isFinite(
      contactToleranceCm,
    )
      ? Math.min(
          Math.max(
            contactToleranceCm,
            0.1,
          ),
          5,
        )
      : current
          .contactToleranceCm;

  return {
    ...current,
    contactToleranceCm:
      safeValue,
  };
}

export function resetWrestlerPose(
  current:
    WrestlerEditorState,
): WrestlerEditorState {
  return {
    ...current,

    poseParameters:
      clonePoseParameters(
        DEFAULT_POSE_PARAMETERS,
      ),

    pelvis:
      clonePelvisState(
        DEFAULT_WRESTLER_PELVIS_STATE,
      ),
  };
}

export function resetWrestlerSupport(
  current:
    WrestlerEditorState,
): WrestlerEditorState {
  return {
    ...current,

    poseParameters: {
      ...current.poseParameters,

      supportMode:
        DEFAULT_POSE_PARAMETERS
          .supportMode,

      supportFootX:
        DEFAULT_POSE_PARAMETERS
          .supportFootX,

      supportFootZ:
        DEFAULT_POSE_PARAMETERS
          .supportFootZ,

      supportFootYaw:
        DEFAULT_POSE_PARAMETERS
          .supportFootYaw,

      secondarySupportFootX:
        DEFAULT_POSE_PARAMETERS
          .secondarySupportFootX,

      secondarySupportFootZ:
        DEFAULT_POSE_PARAMETERS
          .secondarySupportFootZ,

      secondarySupportFootYaw:
        DEFAULT_POSE_PARAMETERS
          .secondarySupportFootYaw,
    },
  };
}

export function cloneWrestlerEditorState(
  source:
    WrestlerEditorState,
): WrestlerEditorState {
  return {
    profile: {
      ...source.profile,
    },

    poseParameters:
      clonePoseParameters(
        source.poseParameters,
      ),

    pelvis:
      clonePelvisState(
        source.pelvis,
      ),

    contactToleranceCm:
      source.contactToleranceCm,
  };
}

export function isFiniteWrestlerEditorState(
  state:
    WrestlerEditorState,
): boolean {
  const profileValues = [
    state.profile.heightCm,
    state.profile.weightKg,
    state.contactToleranceCm,
  ];

  const pelvisValues =
    Object.values(
      state.pelvis,
    );

  const poseValues =
    Object.entries(
      state.poseParameters,
    )
      .filter(
        (
          [, value],
        ) =>
          typeof value ===
          "number",
      )
      .map(
        (
          [, value],
        ) =>
          value as number,
      );

  return [
    ...profileValues,
    ...pelvisValues,
    ...poseValues,
  ].every(
    Number.isFinite,
  );
}

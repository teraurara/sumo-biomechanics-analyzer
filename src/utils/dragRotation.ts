import * as THREE from "three";

import {
  clampJointAngle,
} from "../models/jointLimits";

import type {
  Rotation3D,
} from "../models/wrestlerPose";

export interface DragRotationOptions {
  rotation: Rotation3D;
  jointName: string;
  deltaX: number;
  deltaY: number;
  camera: THREE.Camera;
  parentWorldQuaternion: THREE.Quaternion;
  sensitivity?: number;
}

function normalizeAngle(
  value: number,
): number {
  return (
    (
      value % 360
    ) + 360
  ) % 360;
}

export function rotateBallJointFromCamera({
  rotation,
  jointName,
  deltaX,
  deltaY,
  camera,
  parentWorldQuaternion,
  sensitivity = 0.006,
}: DragRotationOptions): Rotation3D {
  const currentEuler =
    new THREE.Euler(
      THREE.MathUtils.degToRad(
        rotation[0],
      ),
      THREE.MathUtils.degToRad(
        rotation[1],
      ),
      THREE.MathUtils.degToRad(
        rotation[2],
      ),
      "XYZ",
    );

  const currentQuaternion =
    new THREE.Quaternion()
      .setFromEuler(currentEuler);

  /*
   * カメラの上方向と右方向をワールド座標で取得する。
   */
  const cameraQuaternion =
    new THREE.Quaternion();

  camera.getWorldQuaternion(
    cameraQuaternion,
  );

  const cameraUp =
    new THREE.Vector3(0, 1, 0)
      .applyQuaternion(
        cameraQuaternion,
      )
      .normalize();

  const cameraRight =
    new THREE.Vector3(1, 0, 0)
      .applyQuaternion(
        cameraQuaternion,
      )
      .normalize();

  /*
   * ワールド座標のカメラ軸を、
   * 関節の親グループのローカル座標へ変換する。
   */
  const inverseParent =
    parentWorldQuaternion
      .clone()
      .invert();

  const localCameraUp =
    cameraUp
      .clone()
      .applyQuaternion(
        inverseParent,
      )
      .normalize();

  const localCameraRight =
    cameraRight
      .clone()
      .applyQuaternion(
        inverseParent,
      )
      .normalize();

  /*
   * 左右ドラッグ：
   * カメラの上方向を軸に回す。
   *
   * 上下ドラッグ：
   * カメラの右方向を軸に回す。
   */
  const horizontalRotation =
    new THREE.Quaternion()
      .setFromAxisAngle(
        localCameraUp,
        deltaX * sensitivity,
      );

  const verticalRotation =
    new THREE.Quaternion()
      .setFromAxisAngle(
        localCameraRight,
        deltaY * sensitivity,
      );

  const nextQuaternion =
    horizontalRotation
      .multiply(
        verticalRotation,
      )
      .multiply(
        currentQuaternion,
      )
      .normalize();

  const nextEuler =
    new THREE.Euler()
      .setFromQuaternion(
        nextQuaternion,
        "XYZ",
      );

  const nextX =
    normalizeAngle(
      THREE.MathUtils.radToDeg(
        nextEuler.x,
      ),
    );

  const nextY =
    normalizeAngle(
      THREE.MathUtils.radToDeg(
        nextEuler.y,
      ),
    );

  const nextZ =
    normalizeAngle(
      THREE.MathUtils.radToDeg(
        nextEuler.z,
      ),
    );

  return [
    clampJointAngle(
      jointName,
      "x",
      nextX,
    ),

    clampJointAngle(
      jointName,
      "y",
      nextY,
    ),

    clampJointAngle(
      jointName,
      "z",
      nextZ,
    ),
  ];
}

export function rotateHingeFromDrag(
  rotation: Rotation3D,
  jointName: string,
  deltaX: number,
  deltaY: number,
): Rotation3D {
  const dragDistance =
    deltaX - deltaY;

  const nextAngle =
    normalizeAngle(
      rotation[0] +
        dragDistance * 0.35,
    );

  return [
    clampJointAngle(
      jointName,
      "x",
      nextAngle,
    ),
    rotation[1],
    rotation[2],
  ];
}

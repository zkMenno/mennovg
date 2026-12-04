/** HUD view controls -> CameraRig (T-038 #98). Three-free so the app shell can import it. */
export type CameraCommand = 'zoom-in' | 'zoom-out';
export const CAMERA_COMMAND_EVENT = 'mennovg:camera';

export function sendCameraCommand(action: CameraCommand) {
  window.dispatchEvent(new CustomEvent<CameraCommand>(CAMERA_COMMAND_EVENT, { detail: action }));
}

/** Fired once on the first camera gesture (drag, pinch, twist, double-tap, + / −). */
export const CAMERA_GESTURE_EVENT = 'mennovg:camera-gesture';

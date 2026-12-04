/**
 * Camera-moved signal for the DOM pin layout (App.tsx usePinLayout). CameraRig compares the camera
 * pose each frame and calls `bump()` only when it changed, so an idle camera costs the DOM nothing.
 * Three-free so the app shell can import it without pulling the scene chunk.
 */
const listeners = new Set<() => void>();

export const cameraMotion = {
  bump() {
    listeners.forEach((fn) => fn());
  },
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};

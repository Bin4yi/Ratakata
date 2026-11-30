"use client";

import { useSyncExternalStore } from "react";
import { useStore } from "./store";

function mediaStore(query: string) {
  return {
    subscribe(cb: () => void) {
      const mq = matchMedia(query);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    get: () => matchMedia(query).matches,
  };
}
const rm = mediaStore("(prefers-reduced-motion: reduce)");

/** True when the phone asks for reduced motion OR the in-app setting is on. */
export function useReducedMotion() {
  const pref = useSyncExternalStore(rm.subscribe, rm.get, () => false);
  const setting = useStore((s) => s.settings.reduceMotion);
  return pref || setting;
}

export function useOnline() {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener("online", cb);
      window.addEventListener("offline", cb);
      return () => {
        window.removeEventListener("online", cb);
        window.removeEventListener("offline", cb);
      };
    },
    () => navigator.onLine,
    () => true,
  );
}

export function useOrigin() {
  return useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );
}

import { useEffect, useState } from "react";

export function registerSW() {
  if (!("serviceWorker" in navigator) || !import.meta.env.PROD) return;
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((e) => console.warn("SW registration failed", e));
  });
}

let deferred = null;
const listeners = new Set();
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; listeners.forEach((f) => f(true)); });
  window.addEventListener("appinstalled", () => { deferred = null; listeners.forEach((f) => f(false)); });
}

export function useInstall() {
  const [can, setCan] = useState(!!deferred);
  useEffect(() => { listeners.add(setCan); return () => listeners.delete(setCan); }, []);
  const standalone = window.matchMedia?.("(display-mode: standalone)").matches || navigator.standalone;
  return {
    can: can && !standalone,
    standalone: !!standalone,
    async install() {
      if (!deferred) return false;
      deferred.prompt();
      const r = await deferred.userChoice; deferred = null; setCan(false);
      return r.outcome === "accepted";
    },
  };
}

export async function askNotificationPermission() {
  if (!("Notification" in window)) return "unsupported";
  return Notification.requestPermission();
}

export async function showNotification(title, body) {
  if (!("Notification" in window) || Notification.permission !== "granted") return false;
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg?.active) { reg.active.postMessage({ type: "SHOW_NOTIFICATION", title, body }); return true; }
    new Notification(title, { body });
    return true;
  } catch { return false; }
}

"use client";

import { useEffect, useState } from "react";
import styles from "./Pwa.module.css";

export default function Pwa() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    setOffline(!navigator.onLine);

    function handleOnline() {
      setOffline(false);
    }

    function handleOffline() {
      setOffline(true);
    }

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    let cancelled = false;

    async function warmSnapshot() {
      if (
        cancelled ||
        !navigator.serviceWorker.controller
      ) {
        return;
      }

      try {
        await fetch("/api/udhetimet", {
          cache: "no-store",
        });
      } catch {
        // Offline
      }
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener(
        "controllerchange",
        warmSnapshot
      );

      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then(() => navigator.serviceWorker.ready)
        .then(warmSnapshot)
        .catch(() => {});
    }

    return () => {
      cancelled = true;

      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);

      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.removeEventListener(
          "controllerchange",
          warmSnapshot
        );
      }
    };
  }, []);

  return (
    <aside className={styles.wrapper}>
      <div
        className={`${styles.banner} ${
          offline ? styles.offline : ""
        }`}
      >
        <div className={styles.icon}>
          <svg
            width="23"
            height="23"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 3v12" />
            <path d="m7 10 5 5 5-5" />
            <path d="M5 16v4h14v-4" />
          </svg>
        </div>

        <div className={styles.content}>
          <div className={styles.heading}>
            <strong>Qasje pa internet</strong>

            <span
              className={`${styles.status} ${
                offline ? styles.disconnected : ""
              }`}
            >
              {offline ? "Offline" : "Online"}
            </span>
          </div>

          <p>
            {offline
              ? "Nuk ka lidhje me internet. Mund të shikosh kopjen e ruajtur."
              : "Shiko listën e ruajtur edhe pa lidhje me internet."}
          </p>

          <small>
            Të dhënat mund të jenë të vjetra.
            Rezervimet kërkojnë lidhje me internet.
          </small>
        </div>

        <a
          href="/offline.html"
          className={styles.button}
        >
          Hap listën offline
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </aside>
  );
}
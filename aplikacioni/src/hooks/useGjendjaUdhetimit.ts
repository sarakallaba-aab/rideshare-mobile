"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GjendjaUdhetimit } from "@/lib/kerkesat";

export function useGjendjaUdhetimit(
  udhetimId: string,
  fillimisht: GjendjaUdhetimit
) {
  const [gjendja, setGjendja] = useState(fillimisht);
  const [poRilidhemi, setPoRilidhemi] = useState(false);
  const [dukeLexuar, setDukeLexuar] = useState(false);

  const rilexoRef = useRef<() => void>(() => {});

  const rilexo = useCallback(() => {
    rilexoRef.current();
  }, []);

  useEffect(() => {
    let aktiv = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let controller: AbortController | null = null;
    let neProces = false;
    let kerkoPerseri = false;

    function ndaloTimerin() {
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
      }
    }

    async function lexo() {
      if (!aktiv) return;

      ndaloTimerin();

      if (!navigator.onLine) {
        setPoRilidhemi(true);
        return;
      }

      if (document.hidden) return;

      if (neProces) {
        kerkoPerseri = true;
        return;
      }

      neProces = true;
      setDukeLexuar(true);

      const kerkesa = new AbortController();
      controller = kerkesa;

      let vonesa = 5000;

      try {
        const response = await fetch(
          `/api/udhetimet/${encodeURIComponent(udhetimId)}/gjendja`,
          {
            method: "GET",
            cache: "no-store",
            signal: kerkesa.signal,
          }
        );

        if (!response.ok) {
          throw new Error("Leximi dështoi.");
        }

        const data: GjendjaUdhetimit = await response.json();

        if (!aktiv || kerkesa.signal.aborted) return;

        setGjendja((aktualja) => {
          if (data.version < aktualja.version) {
            return aktualja;
          }

          return data;
        });

        setPoRilidhemi(false);
      } catch {
        if (!aktiv || kerkesa.signal.aborted) return;

        setPoRilidhemi(true);
        vonesa = 10000;
      } finally {
        neProces = false;
        controller = null;

        if (aktiv) {
          setDukeLexuar(false);

          if (kerkoPerseri) {
            kerkoPerseri = false;
            void lexo();
          } else if (!document.hidden && navigator.onLine) {
            timer = setTimeout(() => {
              void lexo();
            }, vonesa);
          }
        }
      }
    }

    function offline() {
      ndaloTimerin();
      controller?.abort();
      setPoRilidhemi(true);
    }

    function online() {
      void lexo();
    }

    function ndryshimiDritares() {
      if (document.hidden) {
        ndaloTimerin();
        controller?.abort();
      } else {
        void lexo();
      }
    }

    rilexoRef.current = () => {
      void lexo();
    };

    window.addEventListener("offline", offline);
    window.addEventListener("online", online);

    document.addEventListener(
      "visibilitychange",
      ndryshimiDritares
    );

    void lexo();

    return () => {
      aktiv = false;

      ndaloTimerin();
      controller?.abort();

      rilexoRef.current = () => {};

      window.removeEventListener("offline", offline);
      window.removeEventListener("online", online);

      document.removeEventListener(
        "visibilitychange",
        ndryshimiDritares
      );
    };
  }, [udhetimId]);

  return {
    gjendja,
    poRilidhemi,
    dukeLexuar,
    rilexo,
  };
}
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type {
  Njoftimi,
  GjendjaNjoftimeve,
} from "@/lib/njoftimet";

export default function Njoftimet() {
  const router = useRouter();

  const [autentikuar, setAutentikuar] = useState(false);
  const [hapur, setHapur] = useState(false);
  const [njoftimet, setNjoftimet] = useState<Njoftimi[]>([]);
  const [palexuara, setPalexuara] = useState(0);
  const [toast, setToast] = useState<Njoftimi | null>(null);
  const [gabim, setGabim] = useState(false);
  const [dukeHapur, setDukeHapur] = useState<string | null>(null);

  const pare = useRef(new Set<string>());
  const inicializuar = useRef(false);
  const veprim = useRef(false);
  const gjenerata = useRef(0);
  const rilexo = useRef<() => void>(() => {});

  useEffect(() => {
    let aktiv = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let controller: AbortController | null = null;
    let neProces = false;
    let perseri = false;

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
        setGabim(true);
        return;
      }

      if (document.hidden) return;

      if (neProces) {
        perseri = true;
        return;
      }

      neProces = true;

      const kerkesa = new AbortController();
      controller = kerkesa;

      const versioni = gjenerata.current;
      let vonesa = 5000;

      try {
        const response = await fetch("/api/njoftimet", {
          cache: "no-store",
          signal: kerkesa.signal,
        });

        if (!aktiv || kerkesa.signal.aborted) return;

        if (response.status === 401) {
          setAutentikuar(false);
          setNjoftimet([]);
          setPalexuara(0);
          setToast(null);
          setHapur(false);

          pare.current.clear();
          inicializuar.current = false;

          return;
        }

        if (!response.ok) {
          throw new Error("Leximi dështoi.");
        }

        const data: GjendjaNjoftimeve =
          await response.json();

        if (
          !aktiv ||
          kerkesa.signal.aborted ||
          versioni !== gjenerata.current ||
          veprim.current
        ) {
          return;
        }

        setAutentikuar(true);
        setGabim(false);

        const teReja = data.njoftimet.filter(
          (n) =>
            !n.readAt &&
            !pare.current.has(n.id)
        );

        if (
          inicializuar.current &&
          teReja.length > 0
        ) {
          setToast(teReja[0]);
        }

        data.njoftimet.forEach((n) => {
          pare.current.add(n.id);
        });

        inicializuar.current = true;

        setNjoftimet(data.njoftimet);
        setPalexuara(data.palexuara);
      } catch {
        if (!aktiv || kerkesa.signal.aborted) return;

        setGabim(true);
        vonesa = 10000;
      } finally {
        neProces = false;
        controller = null;

        if (aktiv) {
          if (perseri) {
            perseri = false;
            void lexo();
          } else if (
            !document.hidden &&
            navigator.onLine
          ) {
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
      setGabim(true);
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

    rilexo.current = () => {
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

      rilexo.current = () => {};

      window.removeEventListener("offline", offline);
      window.removeEventListener("online", online);

      document.removeEventListener(
        "visibilitychange",
        ndryshimiDritares
      );
    };
  }, []);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 6000);

    return () => clearTimeout(timer);
  }, [toast]);

  async function hapNjoftimin(njoftimi: Njoftimi) {
    if (veprim.current) return;

    if (njoftimi.readAt) {
      setHapur(false);
      setToast(null);

      router.push(
        `/udhetimi/${encodeURIComponent(
          njoftimi.udhetimId
        )}/kerkesa`
      );

      return;
    }

    if (!navigator.onLine || gabim) return;

    veprim.current = true;
    gjenerata.current += 1;

    setDukeHapur(njoftimi.id);

    try {
      const response = await fetch("/api/njoftimet", {
        method: "PATCH",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          njoftimId: njoftimi.id,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.sukses) {
        throw new Error("Përditësimi dështoi.");
      }

      setNjoftimet((aktuale) =>
        aktuale.map((n) =>
          n.id === njoftimi.id
            ? {
                ...n,
                readAt: new Date().toISOString(),
              }
            : n
        )
      );

      setPalexuara((numri) =>
        Math.max(0, numri - 1)
      );

      setToast(null);
      setHapur(false);
      setGabim(false);

      router.push(
        `/udhetimi/${encodeURIComponent(
          njoftimi.udhetimId
        )}/kerkesa`
      );
    } catch {
      setGabim(true);
    } finally {
      veprim.current = false;
      setDukeHapur(null);
      rilexo.current();
    }
  }

  if (!autentikuar) return null;

  return (
    <div className="njoftimet-container">
      <button
        type="button"
        className="njoftimet-zile"
        aria-label={`Njoftimet, ${palexuara} të palexuara`}
        aria-expanded={hapur}
        aria-controls="njoftimet-panel"
        onClick={() => setHapur(!hapur)}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </svg>

        {palexuara > 0 && (
          <span className="njoftimet-badge">
            {palexuara > 99 ? "99+" : palexuara}
          </span>
        )}
      </button>

      {hapur && (
        <div
          className="njoftimet-panel"
          id="njoftimet-panel"
        >
          <div className="njoftimet-header">
            <h2>Njoftimet</h2>

            <button
              type="button"
              className="njoftimet-mbyll"
              aria-label="Mbyll njoftimet"
              onClick={() => setHapur(false)}
            >
              ×
            </button>
          </div>

          <p className="njoftimet-pershkrim">
            {palexuara} njoftime të palexuara
          </p>

          {gabim && (
            <p role="alert" className="njoftimet-gabim">
              Po rilidhemi · njoftimet mund të jenë
              të vjetra.
            </p>
          )}

          {njoftimet.length === 0 ? (
            <p className="njoftimet-bosh">
              Nuk ke ende njoftime.
            </p>
          ) : (
            <div className="njoftimet-lista">
              {njoftimet.map((njoftimi) => (
                <button
                  key={njoftimi.id}
                  type="button"
                  className={`njoftimet-item ${
                    !njoftimi.readAt
                      ? "njoftimet-palexuar"
                      : ""
                  }`}
                  disabled={
                    dukeHapur !== null ||
                    (gabim && !njoftimi.readAt)
                  }
                  onClick={() =>
                    void hapNjoftimin(njoftimi)
                  }
                >
                  <strong>
                    {njoftimi.lloji === "pranuar"
                      ? "Kërkesa u pranua"
                      : "Kërkesa u refuzua"}
                  </strong>

                  <span>{njoftimi.mesazhi}</span>

                  <small>
                    {new Date(
                      njoftimi.createdAt
                    ).toLocaleString("sq-AL")}
                  </small>

                  {!njoftimi.readAt && (
                    <span className="njoftimet-status">
                      I palexuar
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {toast && (
        <div
          className="njoftimet-toast"
          role="status"
          aria-live="polite"
        >
          <button
            type="button"
            className="njoftimet-toast-content"
            disabled={gabim || dukeHapur !== null}
            onClick={() => void hapNjoftimin(toast)}
          >
            <strong>🔔 Njoftim i ri</strong>
            <span>{toast.mesazhi}</span>
          </button>

          <button
            type="button"
            className="njoftimet-mbyll"
            aria-label="Mbyll njoftimin"
            onClick={() => setToast(null)}
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
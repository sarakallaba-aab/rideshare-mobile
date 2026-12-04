"use client";

import { useRef, useState } from "react";
import { useGjendjaUdhetimit } from "@/hooks/useGjendjaUdhetimit";
import type {
  GjendjaUdhetimit as Gjendja,
} from "@/lib/kerkesat";

type Props = {
  fillimisht: Gjendja;
};

const statuset: Record<string, string> = {
  ne_pritje: "Në pritje",
  pranuar: "E pranuar",
  refuzuar: "E refuzuar",
};

export default function GjendjaUdhetimit({
  fillimisht,
}: Props) {
  const {
    gjendja,
    poRilidhemi,
    dukeLexuar,
    rilexo,
  } = useGjendjaUdhetimit(
    fillimisht.id,
    fillimisht
  );

  const [veprimi, setVeprimi] = useState<string | null>(null);
  const [mesazhi, setMesazhi] = useState("");
  const [gabim, setGabim] = useState(false);

  const neProces = useRef(false);

  async function vepro(
    metoda: "POST" | "PATCH",
    kerkesaId?: string
  ) {
    if (
      neProces.current ||
      poRilidhemi ||
      !navigator.onLine
    ) return;

    neProces.current = true;
    setVeprimi(kerkesaId ?? "dergo");
    setGabim(false);

    setMesazhi(
      metoda === "POST"
        ? "Kërkesa po dërgohet…"
        : "Kërkesa po pranohet…"
    );

    try {
      const response = await fetch(
        `/api/udhetimet/${encodeURIComponent(gjendja.id)}/kerkesat`,
        {
          method: metoda,
          cache: "no-store",
          ...(metoda === "PATCH"
            ? {
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ kerkesaId }),
              }
            : {}),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.sukses) {
        setGabim(true);

        const gabimet: Record<string, string> = {
          hyr: "Duhet të kyçesh përsëri.",
          ndaluar: "Nuk ke autorizim për këtë veprim.",
          fushe: "Të dhënat nuk janë valide.",
          nuk_lejohet:
            "Veprimi nuk lejohet ose nuk ka vende të lira.",
          databaza: "Ruajtja në databazë dështoi.",
        };

        setMesazhi(
          gabimet[data.rezultati] ??
            "Veprimi dështoi."
        );

        return;
      }

      setMesazhi(
        metoda === "PATCH"
          ? "Pranimi u ruajt me sukses."
          : data.rezultati === "ekziston"
            ? "Kërkesa jote tashmë ekziston."
            : "Kërkesa u dërgua me sukses."
      );
    } catch {
      setGabim(true);
      setMesazhi(
        "Përgjigjja nuk u konfirmua. Po rilexojmë gjendjen."
      );
    } finally {
      neProces.current = false;
      setVeprimi(null);
      rilexo();
    }
  }

  const bllokuar =
    poRilidhemi || veprimi !== null;

  const kerkesaIme = gjendja.kerkesat[0];

  return (
    <section>
      <h2>Gjendja e udhëtimit</h2>

      <p>Ora: {gjendja.ora}</p>

      <p>
        Vende të lira: <strong>{gjendja.vende}</strong>
      </p>

      <p>
        Roli:{" "}
        <strong>
          {gjendja.roli === "shofer"
            ? "Shofer"
            : "Udhëtar"}
        </strong>
      </p>

      {poRilidhemi ? (
        <p role="alert">
          Po rilidhemi · të dhënat mund të jenë të vjetra.
        </p>
      ) : (
        <p role="status">
          {dukeLexuar
            ? "Po përditësohet gjendja…"
            : "Përditësim automatik çdo 5 sekonda"}
        </p>
      )}

      {gjendja.eshtePronari ? (
        <>
          <h2>Kërkesat e udhëtarëve</h2>

          {gjendja.kerkesat.length === 0 ? (
            <p>Ende nuk ka kërkesa për këtë udhëtim.</p>
          ) : (
            gjendja.kerkesat.map((kerkesa) => (
              <article key={kerkesa.id}>
                <h3>{kerkesa.emri}</h3>

                <p>
                  Statusi:{" "}
                  <strong>
                    {statuset[kerkesa.status]}
                  </strong>
                </p>

                {kerkesa.status === "ne_pritje" && (
                  <button
                    type="button"
                    disabled={
                      bllokuar || gjendja.vende <= 0
                    }
                    onClick={() =>
                      vepro("PATCH", kerkesa.id)
                    }
                  >
                    {veprimi === kerkesa.id
                      ? "Po pranohet…"
                      : gjendja.vende <= 0
                        ? "Nuk ka vende të lira"
                        : "Prano kërkesën"}
                  </button>
                )}

                {kerkesa.status === "pranuar" && (
                  <p role="status">
                    ✓ Kërkesa është pranuar
                  </p>
                )}
              </article>
            ))
          )}
        </>
      ) : gjendja.roli === "udhetar" ? (
        <>
          <h2>Kërkesa ime</h2>

          {kerkesaIme ? (
            <>
              <p>
                Statusi:{" "}
                <strong>
                  {statuset[kerkesaIme.status]}
                </strong>
              </p>

              {kerkesaIme.status === "pranuar" && (
                <p role="status">
                  ✓ Vendi yt është konfirmuar.
                </p>
              )}

              {kerkesaIme.status === "ne_pritje" && (
                <p>Në pritje të përgjigjes së shoferit.</p>
              )}
            </>
          ) : (
            <button
              type="button"
              disabled={
                bllokuar || gjendja.vende <= 0
              }
              onClick={() => vepro("POST")}
            >
              {veprimi === "dergo"
                ? "Po dërgohet…"
                : gjendja.vende <= 0
                  ? "Nuk ka vende të lira"
                  : "Dërgo kërkesën"}
            </button>
          )}
        </>
      ) : (
        <p>
          Nuk je shoferi pronar i këtij udhëtimi.
        </p>
      )}

      {mesazhi && (
        <p
          role={gabim ? "alert" : "status"}
          aria-live="polite"
        >
          {mesazhi}
        </p>
      )}
    </section>
  );
}
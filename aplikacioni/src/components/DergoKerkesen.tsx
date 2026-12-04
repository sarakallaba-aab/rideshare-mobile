"use client";

import { useState } from "react";

type Props = {
  udhetimId: string;
  vende: number;
};

export default function DergoKerkesen({
  udhetimId,
  vende,
}: Props) {
  const [dukeDerguar, setDukeDerguar] = useState(false);
  const [derguar, setDerguar] = useState(false);
  const [mesazhi, setMesazhi] = useState("");
  const [gabim, setGabim] = useState(false);

  async function dergo() {
    if (dukeDerguar || derguar || vende <= 0) return;

    setDukeDerguar(true);
    setGabim(false);
    setMesazhi("Kërkesa po dërgohet…");

    try {
      const response = await fetch(
        `/api/udhetimet/${udhetimId}/kerkesat`,
        {
          method: "POST",
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (response.ok && data.sukses) {
        setDerguar(true);

        setMesazhi(
          data.rezultati === "ekziston"
            ? "Kërkesa jote tashmë ekziston."
            : "Kërkesa u dërgua me sukses. Në pritje të shoferit."
        );
      } else {
        setGabim(true);

        const gabimet: Record<string, string> = {
          hyr: "Duhet të kyçesh për të dërguar kërkesën.",
          ndaluar: "Vetëm udhëtarët mund të kërkojnë vend.",
          fushe: "Udhëtimi nuk është valid.",
          nuk_lejohet: "Kërkesa nuk mund të dërgohet.",
          databaza: "Ruajtja në databazë dështoi.",
        };

        setMesazhi(
          gabimet[data.rezultati] ??
            "Dërgimi dështoi. Provo përsëri."
        );
      }
    } catch {
      setGabim(true);
      setMesazhi(
        "Nuk u lidhëm me serverin. Provo përsëri."
      );
    } finally {
      setDukeDerguar(false);
    }
  }

  return (
    <section>
      <h2>Kërko një vend</h2>

      <p>Vende të lira: {vende}</p>

      <button
        type="button"
        onClick={dergo}
        disabled={dukeDerguar || derguar || vende <= 0}
      >
        {dukeDerguar
          ? "Po dërgohet…"
          : derguar
            ? "Kërkesa është dërguar ✓"
            : vende <= 0
              ? "Nuk ka vende të lira"
              : "Dërgo kërkesën"}
      </button>

      <p
        role={gabim ? "alert" : "status"}
        aria-live="polite"
      >
        {mesazhi}
      </p>
    </section>
  );
}
import Link from "next/link";
import { notFound } from "next/navigation";
import { gjejUdhetimin } from "@/lib/udhetimet";
import { lexoFavoritet } from "@/lib/favoritet";
import { lexoGjendjen } from "@/lib/kerkesat";
import Vendtakimi from "@/components/Vendtakimi";
import Favoriti from "@/components/Favoriti";
import GjendjaUdhetimit from "@/components/GjendjaUdhetimit";

export const dynamic = "force-dynamic";

export default async function Detajet({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let udhetim;
  let favoritet;
  let gjendja;

  try {
    udhetim = await gjejUdhetimin(id);
    favoritet = await lexoFavoritet(id);
    gjendja = await lexoGjendjen(id);
  } catch {
    return (
      <main>
        <h1>RideShare</h1>

        <p role="alert">
          Nuk u lidhëm me databazën. Provo përsëri.
        </p>

        <Link href="/">← Kthehu te lista</Link>
      </main>
    );
  }

  if (!udhetim) notFound();

  return (
    <main>
      <Link href="/">← Kthehu te lista</Link>

      <h1>
        {udhetim.nisja} – {udhetim.destinacioni}
      </h1>

      <p>Vendtakimi: {udhetim.vendtakimi}</p>

      <Vendtakimi />

      <Favoriti
        udhetimId={udhetim.id}
        fillimishtRuajtur={favoritet.ruajtur}
        fillimishtNumer={favoritet.numer}
      />

      {gjendja ? (
        <GjendjaUdhetimit
          key={gjendja.id}
          fillimisht={gjendja}
        />
      ) : (
        <section>
          <p>Ora: {udhetim.ora}</p>

          <p>Vende të lira: {udhetim.vende}</p>

          <p role="alert">
            Duhet të kyçesh për të dërguar ose menaxhuar kërkesat.
          </p>
        </section>
      )}
    </main>
  );
}
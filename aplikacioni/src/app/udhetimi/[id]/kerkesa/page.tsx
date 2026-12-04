import Link from "next/link";
import { notFound } from "next/navigation";
import { gjejUdhetimin } from "@/lib/udhetimet";
import { lexoGjendjen } from "@/lib/kerkesat";
import GjendjaUdhetimit from "@/components/GjendjaUdhetimit";

export const dynamic = "force-dynamic";

export default async function Kerkesa({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let udhetim;
  let gjendja;

  try {
    udhetim = await gjejUdhetimin(id);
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
      <Link href={`/udhetimi/${id}`}>
        ← Kthehu te detajet
      </Link>

      <h1>Kërkesa për udhëtim</h1>

      <section>
        <h2>
          {udhetim.nisja} – {udhetim.destinacioni}
        </h2>

        <p>Vendtakimi: {udhetim.vendtakimi}</p>
      </section>

      {!gjendja ? (
        <section>
          <p role="alert">
            Duhet të kyçesh për të menaxhuar kërkesat.
          </p>

          <Link href="/panel">
            Kyçu në llogarinë tënde
          </Link>
        </section>
      ) : (
        <GjendjaUdhetimit
          fillimisht={gjendja}
        />
      )}
    </main>
  );
}
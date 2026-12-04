import Link from "next/link";
import { notFound } from "next/navigation";
import { gjejUdhetimin } from "@/lib/udhetimet";
import { lexoGjendjen } from "@/lib/kerkesat";
import DergoKerkesen from "@/components/DergoKerkesen";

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

  const kerkesa = gjendja?.kerkesat[0];

  const statuset: Record<string, string> = {
    ne_pritje: "Në pritje",
    pranuar: "E pranuar",
    refuzuar: "E refuzuar",
  };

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

        <p>Ora: {udhetim.ora}</p>
        <p>Vendtakimi: {udhetim.vendtakimi}</p>
      </section>

      {!gjendja ? (
        <p role="alert">
          Duhet të kyçesh për të kërkuar vend.
        </p>
      ) : gjendja.roli !== "udhetar" ? (
        <p role="alert">
          Vetëm udhëtarët mund të dërgojnë kërkesa.
        </p>
      ) : kerkesa ? (
        <section>
          <h2>Kërkesa ime</h2>

          <p>
            Statusi: <strong>{statuset[kerkesa.status]}</strong>
          </p>

          <p>Vende të lira: {gjendja.vende}</p>

          <p role="status">
            Kërkesa është ruajtur në databazë.
          </p>
        </section>
      ) : (
        <DergoKerkesen
          udhetimId={id}
          vende={gjendja.vende}
        />
      )}
    </main>
  );
}
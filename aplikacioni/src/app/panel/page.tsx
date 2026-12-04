import Link from "next/link";
import Hyrja from "@/components/Hyrja";
import { profiliIm } from "@/lib/lejet";
import { gjejUdhetimin } from "@/lib/udhetimet";
import { ruajOren } from "./actions";

export const dynamic = "force-dynamic";

const mesazhet: Record<string, string> = {
  hyr: "Hyr në llogari para se të ndryshosh udhëtimin.",

  ndaluar:
    "Nuk ke leje për këtë udhëtim. Ora nuk ndryshoi.",

  fushe:
    "Shkruaj një orë të vlefshme, p.sh. 08:25. ID duhet të jetë 1, 2 ose 3.",

  ruajtur:
    "Ora e udhëtimit u përditësua me sukses.",

  databaza:
    "Nuk u lidhëm me databazën. Kontrollo Neon dhe provo përsëri.",
};

export default async function Panel({
  searchParams,
}: {
  searchParams: Promise<{ m?: string }>;
}) {
  const { m } = await searchParams;

  let p;
  let udhetimi;

  try {
    p = await profiliIm();

    if (p?.roli === "shofer") {
      udhetimi = await gjejUdhetimin("2");
    }
  } catch {
    return (
      <main className="app-shell">
        <div className="dashboard-heading">
          <span className="dashboard-eyebrow">
            RideShare Account
          </span>

          <h1>Paneli im</h1>
        </div>

        <div
          className="dashboard-message error"
          role="alert"
        >
          {mesazhet.databaza}
        </div>

        <Link href="/panel" className="action">
          Provo përsëri
        </Link>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <div className="dashboard-heading">
        <span className="dashboard-eyebrow">
          RideShare Account
        </span>

        <h1>Paneli im</h1>

        <p>
          Menaxho profilin, udhëtimet dhe
          aktivitetin tënd.
        </p>
      </div>

      {m && mesazhet[m] && (
        <div
          className={`dashboard-message ${
            m === "ruajtur" ? "success" : "error"
          }`}
          role={m === "ruajtur" ? "status" : "alert"}
        >
          {mesazhet[m]}
        </div>
      )}

      {!p ? (
        <div className="dashboard-card">
          <h2>Mirë se vjen në RideShare</h2>

          <p>
            Kyçu me llogarinë tënde GitHub për
            të menaxhuar udhëtimet, kërkesat dhe
            njoftimet personale.
          </p>

          <div
            className="profile-auth"
            style={{ marginTop: "20px" }}
          >
            <Hyrja brenda={false} />
          </div>
        </div>
      ) : (
        <>
          <div className="profile-card">
            <div className="profile-avatar">
              {p.emri.charAt(0).toUpperCase()}
            </div>

            <div className="profile-info">
              <h2>{p.emri}</h2>

              <p>Llogari e autentikuar me GitHub</p>

              <span className="profile-role">
                {p.roli === "shofer"
                  ? "Shofer"
                  : "Udhëtar"}
              </span>
            </div>

            <div className="profile-auth">
              <Hyrja brenda={true} />
            </div>
          </div>

          <div className="dashboard-grid">
            <div className="dashboard-stat">
              <small>Roli i llogarisë</small>

              <strong>
                {p.roli === "shofer"
                  ? "Shofer"
                  : "Udhëtar"}
              </strong>
            </div>

            <div className="dashboard-stat">
              <small>Autentikimi</small>

              <strong style={{ color: "#36c995" }}>
                Aktiv
              </strong>
            </div>
          </div>

          {p.roli === "shofer" ? (
            <div className="dashboard-card">
              <span className="dashboard-eyebrow">
                Menaxhimi i udhëtimit
              </span>

              <h2>Ndrysho orën e udhëtimit</h2>

              <p>
                Përditëso orarin e nisjes për
                udhëtimin tënd.
              </p>

              {udhetimi && (
                <div className="dashboard-note">
                  <strong>
                    {udhetimi.nisja} –{" "}
                    {udhetimi.destinacioni}
                  </strong>

                  <p>
                    Ora aktuale: {udhetimi.ora}
                  </p>

                  <p>
                    Vende të lira: {udhetimi.vende}
                  </p>
                </div>
              )}

              <form action={ruajOren}>
                <input
                  type="hidden"
                  name="id"
                  value="2"
                />

                <label htmlFor="ora">
                  Ora e re e nisjes
                </label>

                <input
                  id="ora"
                  name="ora"
                  type="time"
                  defaultValue={
                    udhetimi?.ora ?? "08:15"
                  }
                  required
                />

                <button
                  type="submit"
                  className="primary-button"
                >
                  Ruaj ndryshimet
                </button>
              </form>

              <div className="dashboard-note">
                Vetëm shoferi pronar ka të drejtë
                të ndryshojë orarin e udhëtimit.
                Ndryshimet ruhen në databazë.
              </div>
            </div>
          ) : (
            <div className="dashboard-card">
              <span className="dashboard-eyebrow">
                Udhëtimet e mia
              </span>

              <h2>Gjej udhëtimin tënd</h2>

              <p>
                Shfleto udhëtimet, dërgo kërkesa
                për vende dhe merr njoftime kur
                shoferi konfirmon kërkesën tënde.
              </p>

              <Link href="/" className="action">
                Shiko udhëtimet
              </Link>
            </div>
          )}

          <div className="dashboard-card">
            <span className="dashboard-eyebrow">
              Njoftimet personale
            </span>

            <h2>Qëndro i informuar</h2>

            <p>
              Përdor ikonën e ziles në menynë
              kryesore për të parë njoftimet.
              Njoftimet përditësohen automatikisht
              dhe ruhen në llogarinë tënde.
            </p>
          </div>
        </>
      )}

      <div className="dashboard-footer">
        <Link
          href="/"
          className="secondary-button"
        >
          ← Kthehu te udhëtimet
        </Link>

        <span>RideShare AAB · Student Mobility</span>
      </div>
    </main>
  );
}
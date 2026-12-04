import "server-only";
import { getSql } from "./db";
import { profiliIm } from "./lejet";

export type Kerkesa = {
  id: string;
  emri: string;
  status: "ne_pritje" | "pranuar" | "refuzuar";
};

export type GjendjaUdhetimit = {
  id: string;
  nisja: string;
  destinacioni: string;
  ora: string;
  vendtakimi: string;
  vende: number;
  version: number;
  roli: "udhetar" | "shofer";
  eshtePronari: boolean;
  kerkesat: Kerkesa[];
};

// Leximi i gjendjes sipas përdoruesit të kyçur
export async function lexoGjendjen(
  udhetimId: string
): Promise<GjendjaUdhetimit | null> {
  const profili = await profiliIm();

  if (!profili) return null;

  const sql = getSql();

  const rows = await sql`
    SELECT
      u.id,
      u.nisja,
      u.destinacioni,
      u.ora,
      u.vendtakimi,
      u.vende,
      u.version,
      (
        u.shofer_id = ${profili.id}
        AND ${profili.roli} = 'shofer'
      ) AS eshte_pronari,
      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id', k.id::text,
              'emri', p.emri,
              'status', k.status
            )
            ORDER BY k.created_at
          )
          FROM kerkesat k
          JOIN profilet p ON p.github_id = k.user_id
          WHERE k.udhetim_id = u.id
            AND (
              (
                u.shofer_id = ${profili.id}
                AND ${profili.roli} = 'shofer'
              )
              OR k.user_id = ${profili.id}
            )
        ),
        '[]'::json
      ) AS kerkesat
    FROM udhetimet u
    WHERE u.id = ${udhetimId}
  `;

  if (rows.length === 0) return null;

  const r = rows[0];

  return {
    id: String(r.id),
    nisja: String(r.nisja),
    destinacioni: String(r.destinacioni),
    ora: String(r.ora),
    vendtakimi: String(r.vendtakimi),
    vende: Number(r.vende),
    version: Number(r.version),
    roli: profili.roli,
    eshtePronari: Boolean(r.eshte_pronari),
    kerkesat: r.kerkesat as Kerkesa[],
  };
}

// Dërgimi i kërkesës nga udhëtari
export async function dergoKerkesen(udhetimId: string) {
  const profili = await profiliIm();

  if (!profili) return "hyr";
  if (profili.roli !== "udhetar") return "ndaluar";
  if (!udhetimId || udhetimId.length > 100) return "fushe";

  const sql = getSql();

  const rows = await sql`
    WITH udhetimi AS MATERIALIZED (
      SELECT id
      FROM udhetimet
      WHERE id = ${udhetimId}
        AND vende > 0
        AND shofer_id IS NOT NULL
        AND shofer_id <> ${profili.id}
      FOR UPDATE
    ),
    kerkesa_re AS (
      INSERT INTO kerkesat (
        udhetim_id,
        user_id,
        status
      )
      SELECT
        id,
        ${profili.id},
        'ne_pritje'
      FROM udhetimi
      ON CONFLICT (user_id, udhetim_id)
      DO NOTHING
      RETURNING udhetim_id
    )
    UPDATE udhetimet u
    SET version = u.version + 1
    FROM kerkesa_re k
    WHERE u.id = k.udhetim_id
    RETURNING u.id
  `;

  if (rows.length === 1) return "derguar";

  const ekziston = await sql`
    SELECT id
    FROM kerkesat
    WHERE udhetim_id = ${udhetimId}
      AND user_id = ${profili.id}
  `;

  if (ekziston.length > 0) return "ekziston";

  return "nuk_lejohet";
}

// Java 11: Pranimi i kërkesës dhe krijimi i njoftimit
// realizohen brenda të njëjtit operacion atomik.
export async function pranoKerkesen(kerkesaId: string) {
  const profili = await profiliIm();

  if (!profili) return "hyr";
  if (profili.roli !== "shofer") return "ndaluar";
  if (!/^\d{1,18}$/.test(kerkesaId)) return "fushe";

  const sql = getSql();

  const rows = await sql`
    WITH udhetimi AS MATERIALIZED (
      SELECT u.id
      FROM udhetimet u
      JOIN kerkesat k ON k.udhetim_id = u.id
      WHERE k.id = ${kerkesaId}::bigint
        AND u.shofer_id = ${profili.id}
        AND u.vende > 0
      FOR UPDATE OF u
    ),

    kerkesa_pranuar AS (
      UPDATE kerkesat k
      SET
        status = 'pranuar',
        updated_at = NOW()
      FROM udhetimi u
      WHERE k.id = ${kerkesaId}::bigint
        AND k.udhetim_id = u.id
        AND k.status = 'ne_pritje'
      RETURNING
        k.id,
        k.udhetim_id,
        k.user_id
    ),

    udhetimi_perditesuar AS (
      UPDATE udhetimet u
      SET
        vende = u.vende - 1,
        version = u.version + 1
      FROM kerkesa_pranuar k
      WHERE u.id = k.udhetim_id
      RETURNING
        u.id,
        u.vende,
        u.version,
        u.nisja,
        u.destinacioni
    ),

    njoftimi_ri AS (
      INSERT INTO njoftimet (
        kerkesa_id,
        user_id,
        lloji,
        mesazhi
      )
      SELECT
        k.id,
        k.user_id,
        'pranuar',
        CONCAT(
          'Kërkesa jote për udhëtimin ',
          u.nisja,
          ' – ',
          u.destinacioni,
          ' është pranuar. Vendi yt është konfirmuar!'
        )
      FROM kerkesa_pranuar k
      JOIN udhetimi_perditesuar u
        ON u.id = k.udhetim_id
      ON CONFLICT (kerkesa_id, lloji)
      DO NOTHING
      RETURNING id
    )

    SELECT
      u.id,
      u.vende,
      u.version,
      (
        SELECT COUNT(*)
        FROM njoftimi_ri
      ) AS njoftime_te_krijuara
    FROM udhetimi_perditesuar u
  `;

  return rows.length === 1
    ? "pranuar"
    : "nuk_lejohet";
}
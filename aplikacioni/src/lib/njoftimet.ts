import "server-only";
import { getSql } from "./db";
import { profiliIm } from "./lejet";

export type Njoftimi = {
  id: string;
  kerkesaId: string;
  udhetimId: string;
  lloji: "pranuar" | "refuzuar";
  mesazhi: string;
  createdAt: string;
  readAt: string | null;
};

export type GjendjaNjoftimeve = {
  njoftimet: Njoftimi[];
  palexuara: number;
};

// Leximi i njoftimeve personale
export async function lexoNjoftimet(): Promise<GjendjaNjoftimeve | null> {
  const profili = await profiliIm();

  if (!profili) return null;

  const sql = getSql();

  const rows = await sql`
    SELECT
      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id', n.id::text,
              'kerkesaId', n.kerkesa_id::text,
              'udhetimId', k.udhetim_id,
              'lloji', n.lloji,
              'mesazhi', n.mesazhi,
              'createdAt', n.created_at,
              'readAt', n.read_at
            )
            ORDER BY n.created_at DESC, n.id DESC
          )
          FROM njoftimet n
          JOIN kerkesat k ON k.id = n.kerkesa_id
          WHERE n.user_id = ${profili.id}
        ),
        '[]'::json
      ) AS njoftimet,

      (
        SELECT COUNT(*)
        FROM njoftimet
        WHERE user_id = ${profili.id}
          AND read_at IS NULL
      ) AS palexuara
  `;

  return {
    njoftimet: rows[0].njoftimet as Njoftimi[],
    palexuara: Number(rows[0].palexuara),
  };
}

// Shënimi i një njoftimi si të lexuar
export async function shenoSiLexuar(njoftimId: string) {
  const profili = await profiliIm();

  if (!profili) return "hyr";

  if (!/^\d{1,18}$/.test(njoftimId)) {
    return "fushe";
  }

  const sql = getSql();

  const rows = await sql`
    UPDATE njoftimet
    SET read_at = COALESCE(read_at, NOW())
    WHERE id = ${njoftimId}::bigint
      AND user_id = ${profili.id}
    RETURNING id
  `;

  return rows.length === 1
    ? "lexuar"
    : "nuk_lejohet";
}
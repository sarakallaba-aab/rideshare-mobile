BEGIN;

ALTER TABLE udhetimet
ADD COLUMN IF NOT EXISTS version INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS kerkesat (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    udhetim_id TEXT NOT NULL
        REFERENCES udhetimet(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL
        REFERENCES profilet(github_id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'ne_pritje'
        CHECK (status IN ('ne_pritje', 'pranuar', 'refuzuar')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT kerkesat_user_udhetim_unique
        UNIQUE (user_id, udhetim_id)
);

CREATE INDEX IF NOT EXISTS idx_kerkesat_udhetim
ON kerkesat(udhetim_id);

COMMIT;
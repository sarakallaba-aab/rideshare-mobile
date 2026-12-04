BEGIN;

CREATE TABLE IF NOT EXISTS njoftimet (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    kerkesa_id BIGINT NOT NULL REFERENCES kerkesat(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES profilet(github_id) ON DELETE CASCADE,
    lloji TEXT NOT NULL CHECK (lloji IN ('pranuar', 'refuzuar')),
    mesazhi TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    read_at TIMESTAMPTZ DEFAULT NULL,
    CONSTRAINT njoftimet_kerkesa_lloji_unique
        UNIQUE (kerkesa_id, lloji)
);

CREATE INDEX IF NOT EXISTS idx_njoftimet_user
ON njoftimet(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_njoftimet_palexuara
ON njoftimet(user_id)
WHERE read_at IS NULL;

COMMIT;
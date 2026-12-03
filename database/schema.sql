CREATE TABLE IF NOT EXISTS terms (
    id                 BIGSERIAL PRIMARY KEY,
    english_term       VARCHAR(255) NOT NULL UNIQUE,
    kazakh_translation VARCHAR(255) NOT NULL,
    kazakh_explanation TEXT         NOT NULL,
    category           VARCHAR(100) NOT NULL,
    example            TEXT,
    tags               TEXT         NOT NULL DEFAULT '',
    created_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Databases created before tags existed get the column added; new ones already have it.
ALTER TABLE terms ADD COLUMN IF NOT EXISTS tags TEXT NOT NULL DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_terms_category ON terms (category);
CREATE INDEX IF NOT EXISTS idx_terms_english_lower ON terms (LOWER(english_term));

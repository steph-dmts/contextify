CREATE TABLE identities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  context_id UUID NOT NULL REFERENCES contexts(id),
  attributes JSONB NOT NULL,
  locale VARCHAR(10) DEFAULT 'en',
  completeness_score REAL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, context_id, locale)
);

CREATE INDEX idx_identities_user ON identities(user_id);
CREATE INDEX idx_identities_user_context ON identities(user_id, context_id);
CREATE INDEX idx_identities_user_context_locale ON identities(user_id, context_id, locale);

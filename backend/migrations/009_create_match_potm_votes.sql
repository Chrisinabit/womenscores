BEGIN;

CREATE TABLE IF NOT EXISTS match_potm_votes (
  match_id BIGINT NOT NULL REFERENCES matches (id) ON DELETE CASCADE,
  player_id BIGINT NOT NULL REFERENCES players (id) ON DELETE CASCADE,
  team_id BIGINT REFERENCES teams (id) ON DELETE SET NULL,
  voter_token_hash CHAR(64) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT match_potm_votes_match_voter_key UNIQUE (match_id, voter_token_hash)
);

CREATE INDEX IF NOT EXISTS match_potm_votes_match_player_idx
  ON match_potm_votes (match_id, player_id);

COMMIT;

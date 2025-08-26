-- Create refresh_tokens table
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id SERIAL PRIMARY KEY,
  token VARCHAR(255) NOT NULL,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_agent TEXT,
  ip_address INET,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  is_revoked BOOLEAN NOT NULL DEFAULT false,
  revoked_at TIMESTAMP WITH TIME ZONE,
  revoke_reason VARCHAR(100),
  last_used_at TIMESTAMP WITH TIME ZONE,
  last_used_ip INET,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Add indexes for better query performance
CREATE UNIQUE INDEX IF NOT EXISTS idx_refresh_tokens_token ON refresh_tokens(token);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expires_at ON refresh_tokens(expires_at);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_is_revoked ON refresh_tokens(is_revoked);

-- Add function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_refresh_tokens_updated_at ON refresh_tokens;
CREATE TRIGGER update_refresh_tokens_updated_at
BEFORE UPDATE ON refresh_tokens
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Create function to clean up expired tokens
CREATE OR REPLACE FUNCTION cleanup_expired_refresh_tokens()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  WITH deleted AS (
    DELETE FROM refresh_tokens
    WHERE expires_at < NOW()
    AND (is_revoked = true OR revoked_at IS NOT NULL)
    RETURNING 1
  )
  SELECT COUNT(*) INTO deleted_count FROM deleted;
  
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Create a scheduled job to clean up expired tokens daily
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p 
    JOIN pg_namespace n ON p.pronamespace = n.oid 
    WHERE p.proname = 'job_cleanup_expired_tokens'
  ) THEN
    PERFORM pg_cron.schedule(
      'cleanup-expired-tokens',
      '0 3 * * *',  -- Run daily at 3 AM
      'SELECT cleanup_expired_refresh_tokens()'
    );
  END IF;
END
$$;

-- Create a function to get user's active sessions
CREATE OR REPLACE FUNCTION get_user_active_sessions(p_user_id INTEGER)
RETURNS TABLE (
  id INTEGER,
  user_agent TEXT,
  ip_address INET,
  created_at TIMESTAMP WITH TIME ZONE,
  last_used_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE,
  is_current BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    rt.id,
    rt.user_agent,
    rt.ip_address,
    rt.created_at,
    rt.last_used_at,
    rt.expires_at,
    (rt.last_used_at = MAX(rt2.last_used_at) OVER ()) AS is_current
  FROM refresh_tokens rt
  CROSS JOIN (
    SELECT MAX(last_used_at) AS last_used_at 
    FROM refresh_tokens 
    WHERE user_id = p_user_id 
    AND is_revoked = false 
    AND expires_at > NOW()
  ) rt2
  WHERE rt.user_id = p_user_id
  AND rt.is_revoked = false
  AND rt.expires_at > NOW()
  ORDER BY rt.last_used_at DESC NULLS LAST, rt.created_at DESC;
END;
$$ LANGUAGE plpgsql STABLE;

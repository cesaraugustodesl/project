-- Função para expirar listagens de eventos passados
CREATE OR REPLACE FUNCTION expire_past_listings()
RETURNS void AS $$
BEGIN
  UPDATE listings 
  SET status = 'paused'
  WHERE status = 'verified_published'
    AND event_date_time < NOW() - INTERVAL '2 hours';
END;
$$ LANGUAGE plpgsql;


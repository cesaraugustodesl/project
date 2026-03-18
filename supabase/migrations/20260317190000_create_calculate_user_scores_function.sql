CREATE OR REPLACE FUNCTION calculate_user_scores()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  u RECORD;
  v_completed_orders_count integer;
  v_weighted_value_score numeric;
  v_account_age_weeks integer;
  v_avg_transfer_hours numeric;
  v_transfer_speed_score numeric;
  v_disputes_lost_seller integer;
  v_expired_cancellations integer;
  v_rejected_listings integer;
  v_seller_score_raw numeric;
  v_final_seller_score integer;
  v_seller_tier text;
  v_completed_purchases_count integer;
  v_buyer_weighted_score numeric;
  v_avg_confirm_hours numeric;
  v_confirm_speed_score numeric;
  v_disputes_lost_buyer integer;
  v_failed_payments integer;
  v_abandoned_buy_orders integer;
  v_buyer_score_raw numeric;
  v_final_buyer_score integer;
  v_buyer_tier text;
  v_risk_flag boolean;
  v_risk_reason text;
  v_breakdown jsonb;
BEGIN
  FOR u IN SELECT id, created_at FROM users LOOP
    SELECT
      COUNT(*),
      COALESCE(
        SUM(
          total_amount * CASE
            WHEN created_at > NOW() - INTERVAL '3 months' THEN 1.0
            WHEN created_at > NOW() - INTERVAL '6 months' THEN 0.75
            WHEN created_at > NOW() - INTERVAL '12 months' THEN 0.50
            ELSE 0.25
          END
        ),
        0
      )
    INTO v_completed_orders_count, v_weighted_value_score
    FROM orders
    WHERE seller_id = u.id
      AND status IN ('completed', 'auto_confirmed')
      AND escrow_status = 'released_to_seller';

    v_weighted_value_score := LEAST(40, (v_weighted_value_score / 5000.0) * 40);
    v_account_age_weeks := LEAST(20, EXTRACT(EPOCH FROM (NOW() - u.created_at)) / (7 * 86400));

    SELECT COALESCE(AVG(EXTRACT(EPOCH FROM (updated_at - created_at)) / 3600), NULL)
    INTO v_avg_transfer_hours
    FROM orders
    WHERE seller_id = u.id
      AND status IN ('transfer_marked', 'completed', 'auto_confirmed')
      AND created_at > NOW() - INTERVAL '6 months';

    v_transfer_speed_score := CASE
      WHEN v_avg_transfer_hours IS NULL THEN 10
      WHEN v_avg_transfer_hours <= 0.5 THEN 20
      WHEN v_avg_transfer_hours <= 1 THEN 18
      WHEN v_avg_transfer_hours <= 2 THEN 15
      WHEN v_avg_transfer_hours <= 6 THEN 10
      ELSE 5
    END;

    SELECT COUNT(*)
    INTO v_disputes_lost_seller
    FROM disputes d
    JOIN orders o ON d.order_id = o.id
    WHERE o.seller_id = u.id
      AND d.status = 'resolved_buyer_refund'
      AND d.created_at > NOW() - INTERVAL '12 months';

    SELECT COUNT(*)
    INTO v_expired_cancellations
    FROM orders
    WHERE seller_id = u.id
      AND status = 'cancelled'
      AND escrow_status = 'cancelled'
      AND created_at > NOW() - INTERVAL '6 months';

    SELECT COUNT(*)
    INTO v_rejected_listings
    FROM listings
    WHERE seller_id = u.id
      AND status = 'rejected'
      AND created_at > NOW() - INTERVAL '3 months';

    v_seller_score_raw :=
      v_weighted_value_score
      + v_account_age_weeks
      + v_transfer_speed_score
      - LEAST(30, v_disputes_lost_seller * 30)
      - LEAST(15, v_expired_cancellations * 5)
      - LEAST(10, v_rejected_listings * 2);

    v_final_seller_score := GREATEST(0, LEAST(100, ROUND(v_seller_score_raw)));

    v_seller_tier := CASE
      WHEN v_completed_orders_count = 0 THEN 'new'
      WHEN v_final_seller_score >= 85 THEN 'platinum'
      WHEN v_final_seller_score >= 70 THEN 'gold'
      WHEN v_final_seller_score >= 50 THEN 'silver'
      WHEN v_final_seller_score >= 30 THEN 'bronze'
      ELSE 'new'
    END;

    SELECT
      COUNT(*),
      COALESCE(
        SUM(
          total_amount * CASE
            WHEN created_at > NOW() - INTERVAL '3 months' THEN 1.0
            WHEN created_at > NOW() - INTERVAL '6 months' THEN 0.75
            WHEN created_at > NOW() - INTERVAL '12 months' THEN 0.50
            ELSE 0.25
          END
        ),
        0
      )
    INTO v_completed_purchases_count, v_buyer_weighted_score
    FROM orders
    WHERE buyer_id = u.id
      AND status IN ('completed', 'auto_confirmed');

    v_buyer_weighted_score := LEAST(40, (v_buyer_weighted_score / 3000.0) * 40);

    SELECT COALESCE(AVG(EXTRACT(EPOCH FROM (buyer_confirmed_at - updated_at)) / 3600), NULL)
    INTO v_avg_confirm_hours
    FROM orders
    WHERE buyer_id = u.id
      AND status = 'completed'
      AND buyer_confirmed_at IS NOT NULL
      AND created_at > NOW() - INTERVAL '6 months';

    v_confirm_speed_score := CASE
      WHEN v_avg_confirm_hours IS NULL THEN 10
      WHEN v_avg_confirm_hours <= 1 THEN 20
      WHEN v_avg_confirm_hours <= 6 THEN 15
      WHEN v_avg_confirm_hours <= 24 THEN 10
      ELSE 5
    END;

    SELECT COUNT(*)
    INTO v_disputes_lost_buyer
    FROM disputes d
    JOIN orders o ON d.order_id = o.id
    WHERE o.buyer_id = u.id
      AND d.opened_by = 'buyer'
      AND d.status = 'resolved_seller_release'
      AND d.created_at > NOW() - INTERVAL '12 months';

    SELECT COUNT(*)
    INTO v_failed_payments
    FROM orders
    WHERE buyer_id = u.id
      AND payment_status IN ('failed', 'refunded')
      AND status = 'cancelled'
      AND created_at > NOW() - INTERVAL '3 months';

    SELECT COUNT(*)
    INTO v_abandoned_buy_orders
    FROM buy_orders
    WHERE buyer_id = u.id
      AND status IN ('cancelled', 'expired')
      AND created_at > NOW() - INTERVAL '3 months';

    v_buyer_score_raw :=
      v_buyer_weighted_score
      + v_account_age_weeks
      + v_confirm_speed_score
      - LEAST(30, v_disputes_lost_buyer * 30)
      - LEAST(15, v_failed_payments * 5)
      - LEAST(10, v_abandoned_buy_orders * 2);

    v_final_buyer_score := GREATEST(0, LEAST(100, ROUND(v_buyer_score_raw)));

    v_buyer_tier := CASE
      WHEN v_completed_purchases_count = 0 THEN 'new'
      WHEN v_final_buyer_score >= 85 THEN 'platinum'
      WHEN v_final_buyer_score >= 70 THEN 'gold'
      WHEN v_final_buyer_score >= 50 THEN 'silver'
      WHEN v_final_buyer_score >= 30 THEN 'bronze'
      ELSE 'new'
    END;

    v_risk_flag := false;
    v_risk_reason := null;

    IF v_disputes_lost_seller >= 2 THEN
      v_risk_flag := true;
      v_risk_reason := 'Multiplas disputas perdidas como vendedor (' || v_disputes_lost_seller || ')';
    END IF;

    IF v_disputes_lost_buyer >= 1 THEN
      v_risk_flag := true;
      v_risk_reason := COALESCE(v_risk_reason || ' | ', '') || 'Disputa indevida detectada como comprador';
    END IF;

    IF v_final_seller_score < 20
      AND v_final_buyer_score < 20
      AND (v_completed_orders_count + v_completed_purchases_count) > 3 THEN
      v_risk_flag := true;
      v_risk_reason := COALESCE(v_risk_reason || ' | ', '') || 'Score critico bilateral com historico ativo';
    END IF;

    v_breakdown := jsonb_build_object(
      'seller_weighted_value', ROUND(v_weighted_value_score::numeric, 1),
      'seller_account_age_pts', v_account_age_weeks,
      'seller_transfer_speed_pts', v_transfer_speed_score,
      'seller_disputes_lost', v_disputes_lost_seller,
      'seller_expired_cancellations', v_expired_cancellations,
      'seller_rejected_listings', v_rejected_listings,
      'seller_completed_count', v_completed_orders_count,
      'buyer_weighted_value', ROUND(v_buyer_weighted_score::numeric, 1),
      'buyer_confirm_speed_pts', v_confirm_speed_score,
      'buyer_disputes_lost', v_disputes_lost_buyer,
      'buyer_failed_payments', v_failed_payments,
      'buyer_abandoned_orders', v_abandoned_buy_orders,
      'buyer_completed_count', v_completed_purchases_count
    );

    UPDATE users
    SET
      seller_score = v_final_seller_score,
      buyer_score = v_final_buyer_score,
      seller_tier = v_seller_tier,
      buyer_tier = v_buyer_tier,
      risk_flag = v_risk_flag,
      risk_reason = v_risk_reason,
      score_updated_at = NOW()
    WHERE id = u.id;

    INSERT INTO user_score_history (
      user_id,
      seller_score,
      buyer_score,
      seller_tier,
      buyer_tier,
      score_breakdown
    )
    VALUES (
      u.id,
      v_final_seller_score,
      v_final_buyer_score,
      v_seller_tier,
      v_buyer_tier,
      v_breakdown
    );
  END LOOP;
END;
$$;

GRANT EXECUTE ON FUNCTION calculate_user_scores() TO service_role;

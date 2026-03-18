export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          role: 'buyer' | 'seller' | 'admin'
          full_name: string
          cpf: string
          phone: string
          birth_date: string
          kyc_status: 'pending' | 'basic_ok' | 'blocked'
          pix_key: string | null
          whatsapp_notifications_enabled: boolean
          seller_score: number
          buyer_score: number
          seller_tier: 'new' | 'bronze' | 'silver' | 'gold' | 'platinum'
          buyer_tier: 'new' | 'bronze' | 'silver' | 'gold' | 'platinum'
          score_updated_at: string
          risk_flag: boolean
          risk_reason: string | null
          created_at: string
        }
        Insert: {
          id: string
          role?: 'buyer' | 'seller' | 'admin'
          full_name: string
          cpf: string
          phone: string
          birth_date: string
          kyc_status?: 'pending' | 'basic_ok' | 'blocked'
          pix_key?: string | null
          whatsapp_notifications_enabled?: boolean
          seller_score?: number
          buyer_score?: number
          seller_tier?: 'new' | 'bronze' | 'silver' | 'gold' | 'platinum'
          buyer_tier?: 'new' | 'bronze' | 'silver' | 'gold' | 'platinum'
          score_updated_at?: string
          risk_flag?: boolean
          risk_reason?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          role?: 'buyer' | 'seller' | 'admin'
          full_name?: string
          cpf?: string
          phone?: string
          birth_date?: string
          kyc_status?: 'pending' | 'basic_ok' | 'blocked'
          pix_key?: string | null
          whatsapp_notifications_enabled?: boolean
          seller_score?: number
          buyer_score?: number
          seller_tier?: 'new' | 'bronze' | 'silver' | 'gold' | 'platinum'
          buyer_tier?: 'new' | 'bronze' | 'silver' | 'gold' | 'platinum'
          score_updated_at?: string
          risk_flag?: boolean
          risk_reason?: string | null
          created_at?: string
        }
      }
      platforms: {
        Row: {
          id: string
          name: string
          active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          active?: boolean
          created_at?: string
        }
      }
      events: {
        Row: {
          id: string
          platform_id: string
          title: string
          city: string
          event_start_datetime: string
          is_transferable_required: boolean
          created_at: string
        }
        Insert: {
          id?: string
          platform_id: string
          title: string
          city: string
          event_start_datetime: string
          is_transferable_required?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          platform_id?: string
          title?: string
          city?: string
          event_start_datetime?: string
          is_transferable_required?: boolean
          created_at?: string
        }
      }
      listings: {
        Row: {
          id: string
          seller_id: string
          platform_id: string
          event_id: string | null
          event_title: string
          event_date_time: string
          city: string | null
          access_type: 'PASSAPORTE' | 'DIA_UNICO'
          ticket_type: 'INTEIRA' | 'MEIA' | 'SOCIAL'
          quantity_total: number
          quantity_available: number
          price_per_ticket: number
          currency: string
          status: 'draft' | 'awaiting_proof_1' | 'awaiting_proof_2' | 'under_review' | 'rejected' | 'verified_published' | 'sold_out' | 'paused'
          rejection_reason: string | null
          created_at: string
        }
        Insert: {
          id?: string
          seller_id: string
          platform_id: string
          event_id?: string | null
          event_title: string
          event_date_time: string
          city?: string | null
          access_type: 'PASSAPORTE' | 'DIA_UNICO'
          ticket_type: 'INTEIRA' | 'MEIA' | 'SOCIAL'
          quantity_total: number
          quantity_available: number
          price_per_ticket: number
          currency?: string
          status?: 'draft' | 'awaiting_proof_1' | 'awaiting_proof_2' | 'under_review' | 'rejected' | 'verified_published' | 'sold_out' | 'paused'
          rejection_reason?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          seller_id?: string
          platform_id?: string
          event_id?: string | null
          event_title?: string
          event_date_time?: string
          city?: string | null
          access_type?: 'PASSAPORTE' | 'DIA_UNICO'
          ticket_type?: 'INTEIRA' | 'MEIA' | 'SOCIAL'
          quantity_total?: number
          quantity_available?: number
          price_per_ticket?: number
          currency?: string
          status?: 'draft' | 'awaiting_proof_1' | 'awaiting_proof_2' | 'under_review' | 'rejected' | 'verified_published' | 'sold_out' | 'paused'
          rejection_reason?: string | null
          created_at?: string
        }
      }
      listing_proofs: {
        Row: {
          id: string
          listing_id: string
          proof_type: 'PRINT_COMPRA' | 'PRINT_INGRESSOS' | 'PRINT_TRANSFERENCIA'
          file_url: string
          extracted_json: Json
          validation_status: 'pending' | 'approved' | 'rejected'
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          listing_id: string
          proof_type: 'PRINT_COMPRA' | 'PRINT_INGRESSOS' | 'PRINT_TRANSFERENCIA'
          file_url: string
          extracted_json?: Json
          validation_status?: 'pending' | 'approved' | 'rejected'
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          listing_id?: string
          proof_type?: 'PRINT_COMPRA' | 'PRINT_INGRESSOS' | 'PRINT_TRANSFERENCIA'
          file_url?: string
          extracted_json?: Json
          validation_status?: 'pending' | 'approved' | 'rejected'
          notes?: string | null
          created_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          listing_id: string
          seller_id: string
          buyer_id: string
          platform_id: string
          quantity: number
          price_per_ticket: number | null
          subtotal_amount: number | null
          service_fee_amount: number | null
          seller_amount: number | null
          total_amount: number
          payment_status: 'pending' | 'paid' | 'failed' | 'refunded'
          escrow_status: 'holding' | 'released_to_seller' | 'cancelled' | 'in_dispute'
          status: 'pending_payment' | 'awaiting_transfer' | 'transfer_marked' | 'dispute_opened' | 'auto_confirmed' | 'completed' | 'cancelled'
          payment_id: string | null
          external_reference: string | null
          seller_payout_status: string | null
          buyer_ingresse_email: string
          seller_transfer_deadline_at: string | null
          buyer_dispute_deadline_at: string | null
          buyer_confirmed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          listing_id: string
          seller_id: string
          buyer_id: string
          platform_id: string
          quantity: number
          price_per_ticket?: number | null
          subtotal_amount?: number | null
          service_fee_amount?: number | null
          seller_amount?: number | null
          total_amount: number
          payment_status?: 'pending' | 'paid' | 'failed' | 'refunded'
          escrow_status?: 'holding' | 'released_to_seller' | 'cancelled' | 'in_dispute'
          status?: 'pending_payment' | 'awaiting_transfer' | 'transfer_marked' | 'dispute_opened' | 'auto_confirmed' | 'completed' | 'cancelled'
          payment_id?: string | null
          external_reference?: string | null
          seller_payout_status?: string | null
          buyer_ingresse_email: string
          seller_transfer_deadline_at?: string | null
          buyer_dispute_deadline_at?: string | null
          buyer_confirmed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          listing_id?: string
          seller_id?: string
          buyer_id?: string
          platform_id?: string
          quantity?: number
          price_per_ticket?: number | null
          subtotal_amount?: number | null
          service_fee_amount?: number | null
          seller_amount?: number | null
          total_amount?: number
          payment_status?: 'pending' | 'paid' | 'failed' | 'refunded'
          escrow_status?: 'holding' | 'released_to_seller' | 'cancelled' | 'in_dispute'
          status?: 'pending_payment' | 'awaiting_transfer' | 'transfer_marked' | 'dispute_opened' | 'auto_confirmed' | 'completed' | 'cancelled'
          payment_id?: string | null
          external_reference?: string | null
          seller_payout_status?: string | null
          buyer_ingresse_email?: string
          seller_transfer_deadline_at?: string | null
          buyer_dispute_deadline_at?: string | null
          buyer_confirmed_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      disputes: {
        Row: {
          id: string
          order_id: string
          opened_by: 'buyer' | 'seller' | 'system'
          reason: 'NOT_RECEIVED' | 'WRONG_TICKET' | 'OTHER'
          status: 'open' | 'resolved_buyer_refund' | 'resolved_seller_release'
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          order_id: string
          opened_by: 'buyer' | 'seller' | 'system'
          reason: 'NOT_RECEIVED' | 'WRONG_TICKET' | 'OTHER'
          status?: 'open' | 'resolved_buyer_refund' | 'resolved_seller_release'
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          opened_by?: 'buyer' | 'seller' | 'system'
          reason?: 'NOT_RECEIVED' | 'WRONG_TICKET' | 'OTHER'
          status?: 'open' | 'resolved_buyer_refund' | 'resolved_seller_release'
          notes?: string | null
          created_at?: string
        }
      }
      buy_orders: {
        Row: {
          id: string
          buyer_id: string
          event_name: string
          event_date: string | null
          city: string | null
          quantity: number
          max_price_per_ticket: number
          status: 'open' | 'matched' | 'cancelled' | 'expired'
          notes: string | null
          created_at: string
          expires_at: string | null
        }
        Insert: {
          id?: string
          buyer_id: string
          event_name: string
          event_date?: string | null
          city?: string | null
          quantity?: number
          max_price_per_ticket: number
          status?: 'open' | 'matched' | 'cancelled' | 'expired'
          notes?: string | null
          created_at?: string
          expires_at?: string | null
        }
        Update: {
          id?: string
          buyer_id?: string
          event_name?: string
          event_date?: string | null
          city?: string | null
          quantity?: number
          max_price_per_ticket?: number
          status?: 'open' | 'matched' | 'cancelled' | 'expired'
          notes?: string | null
          created_at?: string
          expires_at?: string | null
        }
      }
      notifications: {
        Row: {
          id: string
          user_id: string
          order_id: string | null
          listing_id: string | null
          channel: string
          template_key: string
          payload_json: Json
          status: 'queued' | 'sent' | 'failed' | 'skipped'
          error_message: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          order_id?: string | null
          listing_id?: string | null
          channel?: string
          template_key: string
          payload_json?: Json
          status?: 'queued' | 'sent' | 'failed' | 'skipped'
          error_message?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          order_id?: string | null
          listing_id?: string | null
          channel?: string
          template_key?: string
          payload_json?: Json
          status?: 'queued' | 'sent' | 'failed' | 'skipped'
          error_message?: string | null
          created_at?: string
        }
      }
      user_score_history: {
        Row: {
          id: string
          user_id: string
          seller_score: number
          buyer_score: number
          seller_tier: 'new' | 'bronze' | 'silver' | 'gold' | 'platinum'
          buyer_tier: 'new' | 'bronze' | 'silver' | 'gold' | 'platinum'
          score_breakdown: Json
          calculated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          seller_score: number
          buyer_score: number
          seller_tier: 'new' | 'bronze' | 'silver' | 'gold' | 'platinum'
          buyer_tier: 'new' | 'bronze' | 'silver' | 'gold' | 'platinum'
          score_breakdown?: Json
          calculated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          seller_score?: number
          buyer_score?: number
          seller_tier?: 'new' | 'bronze' | 'silver' | 'gold' | 'platinum'
          buyer_tier?: 'new' | 'bronze' | 'silver' | 'gold' | 'platinum'
          score_breakdown?: Json
          calculated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_user_scores: {
        Args: Record<PropertyKey, never>
        Returns: void
      }
      expire_past_listings: {
        Args: Record<PropertyKey, never>
        Returns: void
      }
    }
    Enums: {
      [_ in never]: never
    }
  }
}

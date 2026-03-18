import { MERCADOPAGO_CONFIG } from './config';

export interface CreatePaymentParams {
  transaction_amount: number;
  description: string;
  external_reference: string;
  payer: {
    email: string;
  };
  notification_url?: string;
  statement_descriptor?: string;
}

export interface CreatePreferenceParams {
  items: Array<{
    title: string;
    quantity: number;
    unit_price: number;
    currency_id: string;
  }>;
  payer: {
    email: string;
  };
  external_reference: string;
  notification_url?: string;
  back_urls?: {
    success: string;
    failure: string;
    pending: string;
  };
  auto_return?: string;
  statement_descriptor?: string;
  expires?: boolean;
  expiration_date_from?: string;
  expiration_date_to?: string;
}

export interface Payment {
  id: number;
  status: string;
  status_detail: string;
  external_reference: string;
  transaction_amount: number;
  date_created: string;
  date_approved?: string;
}

export interface Preference {
  id: string;
  init_point: string;
  sandbox_init_point: string;
}

export interface RefundResponse {
  id: number;
  payment_id: number;
  amount: number;
  status: string;
}

class MercadoPagoClient {
  private accessToken: string;
  private baseUrl: string;

  constructor() {
    this.accessToken = MERCADOPAGO_CONFIG.accessToken;
    this.baseUrl = MERCADOPAGO_CONFIG.baseUrl;

    if (!this.accessToken) {
      throw new Error('MERCADOPAGO_ACCESS_TOKEN is not configured');
    }
  }

  private async request<T>(method: string, endpoint: string, data?: unknown): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.accessToken}`,
      },
      body: data ? JSON.stringify(data) : undefined,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Mercado Pago API error: ${response.status} - ${errorData.message || response.statusText}`);
    }

    return response.json();
  }

  async createPayment(params: CreatePaymentParams): Promise<Payment> {
    return this.request<Payment>('POST', '/v1/payments', params);
  }

  async createPreference(params: CreatePreferenceParams): Promise<Preference> {
    return this.request<Preference>('POST', '/checkout/preferences', params);
  }

  async getPayment(paymentId: string): Promise<Payment> {
    return this.request<Payment>('GET', `/v1/payments/${paymentId}`);
  }

  async refundPayment(paymentId: string): Promise<RefundResponse> {
    return this.request<RefundResponse>('POST', `/v1/payments/${paymentId}/refunds`);
  }

  async searchPayments(externalReference: string): Promise<{ results: Payment[] }> {
    return this.request<{ results: Payment[] }>('GET', `/v1/payments/search?external_reference=${externalReference}`);
  }
}

export const mercadoPagoClient = new MercadoPagoClient();

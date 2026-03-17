// Mercado Pago API Client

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

export interface Payment {
  id: number;
  status: string;
  status_detail: string;
  external_reference: string;
  transaction_amount: number;
  date_created: string;
  date_approved?: string;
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

  private async request<T>(
    method: string,
    endpoint: string,
    data?: any
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.accessToken}`,
      },
      body: data ? JSON.stringify(data) : undefined,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `Mercado Pago API error: ${response.status} - ${
          errorData.message || response.statusText
        }`
      );
    }

    return response.json();
  }

  async createPayment(params: CreatePaymentParams): Promise<Payment> {
    return this.request<Payment>('POST', '/v1/payments', params);
  }

  async getPayment(paymentId: string): Promise<Payment> {
    return this.request<Payment>('GET', `/v1/payments/${paymentId}`);
  }

  async refundPayment(paymentId: string): Promise<RefundResponse> {
    return this.request<RefundResponse>(
      'POST',
      `/v1/payments/${paymentId}/refunds`
    );
  }

  async searchPayments(externalReference: string): Promise<{ results: Payment[] }> {
    return this.request<{ results: Payment[] }>(
      'GET',
      `/v1/payments/search?external_reference=${externalReference}`
    );
  }
}

export const mercadoPagoClient = new MercadoPagoClient();

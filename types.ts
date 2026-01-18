
export type PaymentMethod = 'Kpay' | 'Wave' | 'Cash';

export interface Server {
  id: string;
  name: string;
  countryCode: string; // e.g., 'JP', 'SG'
  cost: number; // Monthly cost of the server
  defaultPrice: number; // Selling price per key
  sold: number;
  limit: number;
  totalRevenue: number; // To track actual profit
}

export interface SalePayload {
  serverId: string;
  price: number; // Total price (Unit Price * Quantity)
  quantity: number;
  paymentMethod: PaymentMethod;
  timestamp: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
}

// Internal app views
export type AppView = 'setup' | 'dashboard';

import { Server } from './types';

export const LOCAL_STORAGE_API_KEY = 'vpn_reseller_api_url';

export const PAYMENT_METHODS = [
  { id: 'Kpay', label: 'KBZ Pay', color: 'bg-blue-600' },
  { id: 'Wave', label: 'Wave Money', color: 'bg-yellow-600' },
  { id: 'Cash', label: 'Cash', color: 'bg-green-600' },
] as const;

// Mock data used when API fails or for demo purposes
export const MOCK_SERVERS: Server[] = [
  {
    id: '1',
    name: 'Japan VIP 1',
    countryCode: 'JP',
    cost: 15000,
    defaultPrice: 4000,
    sold: 22,
    limit: 30,
    totalRevenue: 88000,
  },
  {
    id: '2',
    name: 'Singapore Game',
    countryCode: 'SG',
    cost: 12000,
    defaultPrice: 3000,
    sold: 5,
    limit: 25,
    totalRevenue: 15000,
  },
  {
    id: '3',
    name: 'USA Netflix',
    countryCode: 'US',
    cost: 18000,
    defaultPrice: 5000,
    sold: 28,
    limit: 30,
    totalRevenue: 140000,
  }
];
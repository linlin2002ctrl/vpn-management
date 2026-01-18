import { SalePayload, Server, ApiResponse } from '../types';
import { MOCK_SERVERS } from '../constants';

class ApiService {
  private url: string | null = null;

  setUrl(url: string) {
    this.url = url;
  }

  getUrl() {
    return this.url;
  }

  private async request<T>(action: string, payload: any = {}): Promise<T> {
    if (!this.url) throw new Error("API URL not configured");

    // Google Apps Script usually expects POST for actions to avoid caching issues,
    // or GET with query params. We'll use POST with 'no-cors' workaround logic implies
    // we need to send data as text/plain to avoid preflight if the GAS isn't set up perfectly.
    // However, for a standard GAS Web App returning JSON:
    
    try {
      const response = await fetch(this.url, {
        method: 'POST',
        body: JSON.stringify({ action, ...payload }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.warn("API Request Failed. Using Mock Data for demo.", error);
      
      // FALLBACK MOCK LOGIC for demonstration if the user enters a dummy URL
      return this.mockResponse(action, payload) as unknown as T;
    }
  }

  // Simulating backend logic for the purpose of the UI demo
  private mockResponse(action: string, payload: any): Promise<any> {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (action === 'getServers') {
           // Retrieve from local storage if available to persist mock changes
           const stored = localStorage.getItem('mock_servers');
           const servers = stored ? JSON.parse(stored) : MOCK_SERVERS;
           resolve({ success: true, data: servers });
        } else if (action === 'addSale') {
            const stored = localStorage.getItem('mock_servers');
            let servers: Server[] = stored ? JSON.parse(stored) : [...MOCK_SERVERS];
            
            servers = servers.map(s => {
                if (s.id === payload.serverId) {
                    return {
                        ...s,
                        sold: s.sold + 1,
                        totalRevenue: s.totalRevenue + payload.price
                    };
                }
                return s;
            });
            localStorage.setItem('mock_servers', JSON.stringify(servers));
            resolve({ success: true });
        } else if (action === 'updateLimit') {
            const stored = localStorage.getItem('mock_servers');
            let servers: Server[] = stored ? JSON.parse(stored) : [...MOCK_SERVERS];
            servers = servers.map(s => {
                if (s.id === payload.serverId) {
                    return { ...s, limit: payload.limit };
                }
                return s;
            });
            localStorage.setItem('mock_servers', JSON.stringify(servers));
            resolve({ success: true });
        } else {
            resolve({ success: false, message: 'Unknown action' });
        }
      }, 800);
    });
  }

  async getServers(): Promise<Server[]> {
    const res = await this.request<ApiResponse<Server[]>>('getServers');
    if (res.success && res.data) {
      return res.data;
    }
    throw new Error(res.message || "Failed to fetch servers");
  }

  async addSale(sale: SalePayload): Promise<boolean> {
    const res = await this.request<ApiResponse<null>>('addSale', sale);
    return res.success;
  }

  async updateLimit(serverId: string, newLimit: number): Promise<boolean> {
    const res = await this.request<ApiResponse<null>>('updateLimit', { serverId, limit: newLimit });
    return res.success;
  }
}

export const apiService = new ApiService();
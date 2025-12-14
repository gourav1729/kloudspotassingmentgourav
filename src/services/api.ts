import axios, { AxiosInstance, AxiosError } from 'axios';
import type {
  LoginCredentials,
  AuthResponse,
  DwellTimeResponse,
  FootfallResponse,
  OccupancyResponse,
  DemographicsResponse,
  EntryExitResponse,
  Site,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://hiring-dev.internal.kloudspot.com/api';

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 20000, // 20 second timeout - some endpoints take longer
    });

    // Add request interceptor to include auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Add response interceptor to handle errors
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Unauthorized - clear token and redirect to login
          localStorage.removeItem('authToken');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      // The API might expect 'loginId' instead of 'email' based on the problem statement
      // Try loginId first, fallback to email
      const payload: any = {
        password: credentials.password,
      };
      
      // Use loginId if it looks like an email, otherwise use as-is
      if (credentials.email.includes('@')) {
        // It's an email, try both fields
        payload.loginId = credentials.email;
        payload.email = credentials.email;
      } else {
        // It's a login ID
        payload.loginId = credentials.email;
      }
      
      const response = await this.client.post<AuthResponse>('/auth/login', payload);
      
      // Log the full response for debugging
      console.log('=== LOGIN RESPONSE ===');
      console.log('Full response:', response);
      console.log('Response data:', response.data);
      console.log('Response data type:', typeof response.data);
      console.log('Response data keys:', Object.keys(response.data || {}));
      console.log('====================');
      
      // Handle different response structures - check if response.data is actually the data
      const responseData = response.data;
      
      // Handle different response structures
      const token = responseData.token || 
                   (responseData as any).accessToken || 
                   (responseData as any).access_token ||
                   (responseData as any).data?.token ||
                   (responseData as any).token;
      
      if (token) {
        localStorage.setItem('authToken', token);
        console.log('✓ Token stored in localStorage');
      } else {
        console.warn('⚠ No token found in response. Checked:', {
          'response.data.token': responseData.token,
          'response.data.accessToken': (responseData as any).accessToken,
          'response.data.access_token': (responseData as any).access_token,
          'response.data.data.token': (responseData as any).data?.token,
        });
      }
      
      // Store siteId if provided in response
      // Check multiple possible locations in the response
      const siteId = responseData.siteId || 
                    responseData.user?.siteId || 
                    (responseData as any).data?.siteId ||
                    (responseData as any).site?.id ||
                    (responseData as any).siteId ||
                    (responseData as any).site_id ||
                    (responseData as any).siteID;
      
      console.log('Extracted siteId:', siteId);
      console.log('Checked locations:', {
        'response.data.siteId': responseData.siteId,
        'response.data.user?.siteId': responseData.user?.siteId,
        'response.data.data?.siteId': (responseData as any).data?.siteId,
        'response.data.site?.id': (responseData as any).site?.id,
        'response.data.site_id': (responseData as any).site_id,
        'response.data.siteID': (responseData as any).siteID,
      });
      
      if (siteId) {
        localStorage.setItem('siteId', String(siteId));
        console.log('✓ siteId stored in localStorage:', siteId);
      } else {
        console.warn('⚠ No siteId found in login response. Attempting to fetch from /api/sites...');
        // Try to fetch siteId from the sites endpoint
        try {
          const sites = await this.getSites();
          if (sites && sites.length > 0) {
            const firstSiteId = sites[0].siteId;
            localStorage.setItem('siteId', firstSiteId);
            console.log('✓ siteId fetched from /api/sites and stored:', firstSiteId);
          } else {
            console.warn('⚠ No sites found. API calls may fail if siteId is required.');
          }
        } catch (sitesError: any) {
          console.warn('⚠ Failed to fetch sites:', sitesError.message);
          console.warn('⚠ API calls may fail if siteId is required.');
        }
      }
      
      return response.data;
    } catch (error: any) {
      console.error('Login error:', error);
      if (error.response) {
        console.error('Error response data:', error.response.data);
        console.error('Error status:', error.response.status);
        console.error('Error headers:', error.response.headers);
      } else if (error.request) {
        console.error('No response received. Request:', error.request);
      }
      throw error;
    }
  }

  async getSites(): Promise<Site[]> {
    try {
      console.log('API: getSites');
      const response = await this.client.get<Site[]>('/sites');
      console.log('API: getSites response', response.data);
      return Array.isArray(response.data) ? response.data : [];
    } catch (error: any) {
      console.error('API: getSites error', error);
      throw error;
    }
  }

  async startSimulation(): Promise<any> {
    try {
      console.log('API: startSimulation');
      const response = await this.client.get('/sim/start');
      console.log('API: startSimulation response', response.data);
      return response.data;
    } catch (error: any) {
      console.error('API: startSimulation error', error);
      throw error;
    }
  }

  async stopSimulation(): Promise<any> {
    try {
      console.log('API: stopSimulation');
      const response = await this.client.get('/sim/stop');
      console.log('API: stopSimulation response', response.data);
      return response.data;
    } catch (error: any) {
      console.error('API: stopSimulation error', error);
      throw error;
    }
  }

  getSiteId(): string | null {
    return localStorage.getItem('siteId');
  }

  setSiteId(siteId: string): void {
    localStorage.setItem('siteId', siteId);
  }

  private getRequestParams(params?: Record<string, any>): Record<string, any> {
    const siteId = this.getSiteId();
    const requestParams = { ...(params || {}) };
    
    // Add siteId if not already present and we have one stored
    if (!requestParams.siteId && siteId) {
      requestParams.siteId = siteId;
    }
    
    // Ensure fromUtc and toUtc are numbers (epoch milliseconds)
    if (requestParams.fromUtc !== undefined) {
      requestParams.fromUtc = Number(requestParams.fromUtc);
    }
    if (requestParams.toUtc !== undefined) {
      requestParams.toUtc = Number(requestParams.toUtc);
    }
    
    return requestParams;
  }

  async getDwellTime(params?: Record<string, any>): Promise<DwellTimeResponse> {
    try {
      const requestParams = this.getRequestParams(params);
      console.log('API: getDwellTime - Request URL:', `${this.client.defaults.baseURL}/analytics/dwell`);
      console.log('API: getDwellTime - Request params:', JSON.stringify(requestParams, null, 2));
      console.log('API: getDwellTime - Has siteId:', !!requestParams.siteId);
      console.log('API: getDwellTime - Has fromUtc:', !!requestParams.fromUtc);
      console.log('API: getDwellTime - Has toUtc:', !!requestParams.toUtc);
      
      const startTime = Date.now();
      const response = await this.client.post<DwellTimeResponse>('/analytics/dwell', requestParams);
      const duration = Date.now() - startTime;
      console.log(`API: getDwellTime response (${duration}ms)`, response.data);
      return response.data;
    } catch (error: any) {
      console.error('API: getDwellTime error', error);
      if (error.code === 'ECONNABORTED') {
        console.error('Request timed out after 30 seconds');
      }
      if (error.response) {
        console.error('Error response:', error.response.data);
        console.error('Error status:', error.response.status);
        console.error('Request that failed:', error.config?.data);
      } else if (error.request) {
        console.error('No response received. Possible issues:');
        console.error('- Network connectivity');
        console.error('- CORS blocking');
        console.error('- Server not responding');
        console.error('- Request:', error.request);
      }
      throw error;
    }
  }

  async getFootfall(params?: Record<string, any>): Promise<FootfallResponse> {
    try {
      const requestParams = this.getRequestParams(params);
      console.log('API: getFootfall - Request params:', JSON.stringify(requestParams, null, 2));
      const response = await this.client.post<FootfallResponse>('/analytics/footfall', requestParams);
      console.log('API: getFootfall response', response.data);
      return response.data;
    } catch (error: any) {
      console.error('API: getFootfall error', error);
      if (error.response) {
        console.error('Error response:', error.response.data);
        console.error('Request that failed:', error.config?.data);
      }
      throw error;
    }
  }

  async getOccupancy(params?: Record<string, any>): Promise<OccupancyResponse> {
    try {
      const requestParams = this.getRequestParams(params);
      console.log('API: getOccupancy - Request params:', JSON.stringify(requestParams, null, 2));
      const response = await this.client.post<OccupancyResponse>('/analytics/occupancy', requestParams);
      console.log('API: getOccupancy response', response.data);
      return response.data;
    } catch (error: any) {
      console.error('API: getOccupancy error', error);
      if (error.response) {
        console.error('Error response:', error.response.data);
        console.error('Request that failed:', error.config?.data);
      }
      throw error;
    }
  }

  async getDemographics(params?: Record<string, any>): Promise<DemographicsResponse> {
    try {
      const requestParams = this.getRequestParams(params);
      console.log('API: getDemographics - Request params:', JSON.stringify(requestParams, null, 2));
      const response = await this.client.post<DemographicsResponse>('/analytics/demographics', requestParams);
      console.log('API: getDemographics response', response.data);
      return response.data;
    } catch (error: any) {
      console.error('API: getDemographics error', error);
      if (error.response) {
        console.error('Error response:', error.response.data);
        console.error('Request that failed:', error.config?.data);
      }
      throw error;
    }
  }

  async getEntryExit(params?: Record<string, any>): Promise<EntryExitResponse> {
    try {
      const requestParams = this.getRequestParams(params);
      console.log('API: getEntryExit - Request params:', JSON.stringify(requestParams, null, 2));
      const response = await this.client.post<EntryExitResponse>('/analytics/entry-exit', requestParams);
      console.log('API: getEntryExit response', response.data);
      return response.data;
    } catch (error: any) {
      console.error('API: getEntryExit error', error);
      if (error.response) {
        console.error('Error response:', error.response.data);
        console.error('Request that failed:', error.config?.data);
      }
      throw error;
    }
  }

  logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('siteId');
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem('authToken');
  }
}

export const apiService = new ApiService();


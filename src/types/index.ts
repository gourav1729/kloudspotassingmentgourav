export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user?: {
    email: string;
    name?: string;
    siteId?: string;
  };
  siteId?: string;
}

export interface Zone {
  zoneId: string;
  name: string;
  securityLevel: 'high' | 'medium' | 'low';
}

export interface Site {
  siteId: string;
  name: string;
  timezone: string;
  country: string;
  city: string;
  zones: Zone[];
}

export interface SitesResponse {
  sites: Site[];
}

export interface DwellTimeResponse {
  averageDwellTime: number;
  comparison?: {
    previous: number;
    change: number;
    changePercent: number;
  };
}

export interface FootfallResponse {
  todayFootfall: number;
  comparison?: {
    previous: number;
    change: number;
    changePercent: number;
  };
}

export interface OccupancyDataPoint {
  timestamp: string;
  occupancy: number;
}

export interface OccupancyResponse {
  data: OccupancyDataPoint[];
  currentOccupancy: number;
  comparison?: {
    previous: number;
    change: number;
    changePercent: number;
  };
}

export interface DemographicsDataPoint {
  timestamp: string;
  male: number;
  female: number;
}

export interface DemographicsResponse {
  data: DemographicsDataPoint[];
  current: {
    male: number;
    female: number;
    total: number;
  };
}

export interface EntryExitRecord {
  personId: string;
  personName: string;
  zoneId: string;
  zoneName: string;
  severity: string;
  entryUtc: number; // epoch milliseconds
  entryLocal: string;
  exitUtc: number | null; // epoch milliseconds
  exitLocal: string | null;
  dwellMinutes: number;
}

export interface EntryExitResponse {
  siteId: string;
  totalRecords: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  records: EntryExitRecord[];
}

export interface SocketAlertEvent {
  actionType?: 'entry' | 'exit';
  zone?: string;
  zoneId?: string;
  zoneName?: string;
  site?: string;
  severity?: 'low' | 'medium' | 'high';
  timestamp?: string;
  personName?: string;
  personId?: string;
  [key: string]: any; // Allow additional fields from socket
}

export interface SocketOccupancyEvent {
  zone?: string;
  floor?: string;
  occupancy: number;
  timestamp: string;
}


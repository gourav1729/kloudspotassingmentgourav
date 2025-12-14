import { useEffect, useState } from 'react';
import { apiService } from '../services/api';
import { socketService } from '../services/socket';
import { useNotifications } from '../contexts/NotificationContext';
import { MetricCard } from '../components/MetricCard';
import { SiteIdHelper } from '../components/SiteIdHelper';
import { formatDwellTime } from '../utils/format';
import {
  Calendar,
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  ReferenceLine,
} from 'recharts';
import type {
  DwellTimeResponse,
  FootfallResponse,
  OccupancyResponse,
  DemographicsResponse,
  SocketAlertEvent,
  SocketOccupancyEvent,
} from '../types';
import { format, parseISO } from 'date-fns';
import { getTodayRange, getLastDaysRange } from '../utils/time';
import { runDiagnostics } from '../utils/diagnostics';

export const Dashboard: React.FC = () => {
  const { addNotification } = useNotifications();
  const [dwellTime, setDwellTime] = useState<DwellTimeResponse | null>(null);
  const [footfall, setFootfall] = useState<FootfallResponse | null>(null);
  const [occupancy, setOccupancy] = useState<OccupancyResponse | null>(null);
  const [demographics, setDemographics] = useState<DemographicsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Run diagnostics first to identify issues
    const initialize = async () => {
      console.log('=== DASHBOARD INITIALIZATION ===');
      
      // Run diagnostics
      await runDiagnostics();
      
      // Check if simulation needs to be started
      try {
        await apiService.startSimulation();
        console.log('✓ Simulation started/checked');
      } catch (err) {
        console.warn('⚠ Could not start simulation (may already be running):', err);
      }

      // Load dashboard data
      loadDashboardData();
      
      // Setup socket listeners
      setupSocketListeners();
    };

    initialize();

    return () => {
      socketService.offAlert();
      socketService.offLiveOccupancy();
    };
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('Loading dashboard data...');
      
      // Ensure siteId is available - try to get from localStorage or fetch from API
      let siteId = apiService.getSiteId();
      
      // If siteId is not found, try to fetch it from the sites API
      if (!siteId) {
        console.warn('siteId not found in localStorage. Attempting to fetch from /api/sites...');
        try {
          const sites = await apiService.getSites();
          if (sites && sites.length > 0) {
            siteId = sites[0].siteId;
            apiService.setSiteId(siteId);
            console.log('✓ siteId fetched and stored:', siteId);
          } else {
            throw new Error('No sites available. Please contact support.');
          }
        } catch (sitesError: any) {
          console.error('Failed to fetch sites:', sitesError);
          throw new Error('Could not fetch siteId. Please log out and log back in.');
        }
      } else {
        console.log('Using siteId from localStorage:', siteId);
      }

      // Get time range - for dashboard, use today's data
      // For trends, we might want last 7 days
      const todayRange = getTodayRange();
      const last7DaysRange = getLastDaysRange(7);
      
      // Use Promise.allSettled so one failure doesn't block everything
      const results = await Promise.allSettled([
        apiService.getDwellTime(siteId ? { 
          siteId, 
          ...todayRange 
        } : todayRange),
        apiService.getFootfall(siteId ? { 
          siteId, 
          ...todayRange 
        } : todayRange),
        apiService.getOccupancy(siteId ? { 
          siteId, 
          ...last7DaysRange 
        } : last7DaysRange),
        apiService.getDemographics(siteId ? { 
          siteId, 
          ...last7DaysRange 
        } : last7DaysRange),
      ]);

      console.log('Dashboard API results:', results);

      // Transform API responses to match our expected structure
      const transformDwellTime = (response: any): DwellTimeResponse => {
        if (!response) return { averageDwellTime: 0 };
        // API returns avgDwellMinutes, convert to seconds
        return {
          averageDwellTime: response.avgDwellMinutes ? response.avgDwellMinutes * 60 : 0,
          comparison: response.comparison,
        };
      };

      const transformFootfall = (response: any): FootfallResponse => {
        if (!response) return { todayFootfall: 0 };
        return {
          todayFootfall: response.footfall || 0,
          comparison: response.comparison,
        };
      };

      const transformOccupancy = (response: any): OccupancyResponse => {
        if (!response) return { data: [], currentOccupancy: 0 };
        
        // Log first bucket to see structure
        if (response.buckets && response.buckets.length > 0) {
          console.log('First occupancy bucket sample:', response.buckets[0]);
        }
        
        // API returns buckets array, transform to our expected format
        // Buckets have: {utc: number, local: string, avg: number}
        const data = (response.buckets || []).map((bucket: any) => {
          // utc is epoch milliseconds, convert to ISO string
          const timestamp = bucket.utc 
            ? new Date(bucket.utc).toISOString()
            : (bucket.hourUtc 
              ? new Date(bucket.hourUtc).toISOString()
              : (bucket.timestamp || bucket.time || new Date().toISOString()));
          
          return {
            timestamp,
            occupancy: bucket.avg !== undefined ? bucket.avg : (bucket.occupancy !== undefined ? bucket.occupancy : (bucket.count || 0)),
          };
        });

        // Get current occupancy from last bucket
        const currentOccupancy = data.length > 0 
          ? data[data.length - 1].occupancy 
          : 0;

        console.log('Transformed occupancy data:', { 
          bucketCount: response.buckets?.length, 
          dataPoints: data.length,
          currentOccupancy,
          sampleData: data.slice(0, 3) // Show first 3 data points
        });

        return {
          data,
          currentOccupancy,
          comparison: response.comparison,
        };
      };

      const transformDemographics = (response: any): DemographicsResponse => {
        if (!response) return { 
          data: [], 
          current: { male: 0, female: 0, total: 0 } 
        };
        
        // Log first bucket to see structure
        if (response.buckets && response.buckets.length > 0) {
          console.log('First demographics bucket sample:', response.buckets[0]);
        }
        
        // API returns buckets array, transform to our expected format
        // Buckets have: {utc: number, local: string, male: number, female: number}
        const data = (response.buckets || []).map((bucket: any) => {
          // utc is epoch milliseconds, convert to ISO string
          const timestamp = bucket.utc 
            ? new Date(bucket.utc).toISOString()
            : (bucket.hourUtc 
              ? new Date(bucket.hourUtc).toISOString()
              : (bucket.timestamp || bucket.time || new Date().toISOString()));
          
          return {
            timestamp,
            male: bucket.male !== undefined ? bucket.male : (bucket.maleCount || 0),
            female: bucket.female !== undefined ? bucket.female : (bucket.femaleCount || 0),
          };
        });

        // Calculate current demographics from last bucket
        const lastBucket = data.length > 0 ? data[data.length - 1] : null;
        const current = lastBucket
          ? {
              male: lastBucket.male,
              female: lastBucket.female,
              total: lastBucket.male + lastBucket.female,
            }
          : { male: 0, female: 0, total: 0 };

        console.log('Transformed demographics data:', { 
          bucketCount: response.buckets?.length, 
          dataPoints: data.length,
          current,
          sampleData: data.slice(0, 3) // Show first 3 data points
        });

        return {
          data,
          current,
        };
      };

      // Process each result
      const [dwellResult, footResult, occResult, demoResult] = results;

      if (dwellResult.status === 'fulfilled') {
        setDwellTime(transformDwellTime(dwellResult.value));
      } else {
        console.error('Dwell time failed:', dwellResult.reason);
      }

      if (footResult.status === 'fulfilled') {
        setFootfall(transformFootfall(footResult.value));
      } else {
        console.error('Footfall failed:', footResult.reason);
      }

      if (occResult.status === 'fulfilled') {
        setOccupancy(transformOccupancy(occResult.value));
      } else {
        console.error('Occupancy failed:', occResult.reason);
      }

      if (demoResult.status === 'fulfilled') {
        setDemographics(transformDemographics(demoResult.value));
      } else {
        console.error('Demographics failed:', demoResult.reason);
      }

      // Check if we got any successful results
      const hasAnySuccess = results.some(r => r.status === 'fulfilled');
      
      if (!hasAnySuccess) {
        // All failed - collect error messages
        const errors = results
          .filter(r => r.status === 'rejected')
          .map(r => r.status === 'rejected' ? r.reason : null)
          .filter(Boolean);
        
        const errorMessages = errors.map((e: any) => 
          e.response?.data?.message || e.message || 'Request failed'
        ).join('; ');
        
        throw new Error(`All API calls failed: ${errorMessages}`);
      }
      
      // At least one succeeded - show what we have
      console.log('✓ Dashboard loaded with partial data');
    } catch (err: any) {
      let errorMessage = err.response?.data?.message || 
                         err.response?.data?.error ||
                         err.message || 
                         'Failed to load dashboard data';
      
      // Handle timeout specifically
      if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
        errorMessage = `Request timeout: The API is not responding. Possible causes:
        • The simulation may not be running
        • Network connectivity issues  
        • API server might be down or slow
        • Check browser console (F12) for details`;
      }
      
      // Check if the error is about missing siteId
      if (errorMessage.toLowerCase().includes('siteid') || 
          errorMessage.toLowerCase().includes('site id')) {
        errorMessage = `Missing siteId: ${errorMessage}. Please check the browser console for login response details, or contact support.`;
      }
      
      // Only set error if we have no data at all
      const hasAnyData = occupancy || footfall || dwellTime || demographics;
      if (!hasAnyData) {
        setError(errorMessage);
      } else {
        // We have some data, just log the error
        console.warn('Some API calls failed, but showing available data:', errorMessage);
      }
      
      console.error('Dashboard load error:', err);
      console.error('Error details:', {
        message: err.message,
        code: err.code,
        status: err.response?.status,
        data: err.response?.data,
      });
      
      // Log diagnostic info
      console.error('=== DIAGNOSTIC INFO ===');
      console.error('siteId in localStorage:', localStorage.getItem('siteId'));
      console.error('Auth token present:', !!localStorage.getItem('authToken'));
      console.error('API Base URL:', import.meta.env.VITE_API_BASE_URL || 'https://hiring-dev.internal.kloudspot.com/api');
      console.error('=====================');
    } finally {
      // Always clear loading state, even if there were errors
      setLoading(false);
      console.log('Dashboard loading complete');
    }
  };

  const setupSocketListeners = () => {
    socketService.connect();

    socketService.onAlert((data: SocketAlertEvent) => {
      console.log('Socket alert received:', data);
      // Transform the data to ensure all fields are properly set
      const transformedData: SocketAlertEvent = {
        ...data,
        zone: data.zone || (data as any).zoneId || (data as any).zoneName || 'Unknown Zone',
        personName: data.personName || (data as any).personName || (data as any).name || 'Unknown',
        actionType: data.actionType || ((data as any).actionType === 'exit' ? 'exit' : 'entry'),
        severity: data.severity || (data as any).severity || 'low',
        timestamp: data.timestamp || (data as any).timestamp || new Date().toISOString(),
      };
      console.log('Transformed alert data:', transformedData);
      addNotification(transformedData); // Add to global notifications
    });

    socketService.onLiveOccupancy((data: SocketOccupancyEvent) => {
      if (occupancy) {
        setOccupancy((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            currentOccupancy: data.occupancy,
            data: [
              ...prev.data,
              {
                timestamp: data.timestamp,
                occupancy: data.occupancy,
              },
            ].slice(-100), // Keep last 100 data points
          };
        });
      }
    });
  };

  const formatChartDate = (dateString: string) => {
    try {
      // Handle ISO strings
      if (typeof dateString === 'string' && dateString.includes('T')) {
        const date = parseISO(dateString);
        if (!isNaN(date.getTime())) {
          return format(date, 'HH:mm');
        }
      }
      // If it's a number (epoch), try converting
      if (typeof dateString === 'number' || (!isNaN(Number(dateString)) && !dateString.includes('T'))) {
        const date = new Date(Number(dateString));
        if (!isNaN(date.getTime())) {
          return format(date, 'HH:mm');
        }
      }
      return dateString;
    } catch (err) {
      console.warn('Error formatting chart date:', dateString, err);
      return dateString;
    }
  };

  const occupancyChartData = (occupancy?.data || [])
    .filter((point) => point && point.timestamp) // Filter out invalid points
    .map((point) => ({
      time: formatChartDate(point.timestamp),
      occupancy: Math.round(point.occupancy || 0), // Round to whole numbers
    }))
    .filter((point) => point.time && point.time !== 'Invalid Date'); // Remove invalid dates

  const demographicsChartData = (demographics?.data || [])
    .filter((point) => point && point.timestamp) // Filter out invalid points
    .map((point) => ({
      time: formatChartDate(point.timestamp),
      male: Math.round(point.male || 0), // Round to whole numbers
      female: Math.round(point.female || 0), // Round to whole numbers
    }))
    .filter((point) => point.time && point.time !== 'Invalid Date'); // Remove invalid dates

  const pieChartData = demographics?.current
    ? [
        { name: 'Male', value: demographics.current.male },
        { name: 'Female', value: demographics.current.female },
      ]
    : [];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        <p className="text-gray-600">Loading dashboard data...</p>
        <p className="text-sm text-gray-500">This may take a few seconds</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <strong>Error loading dashboard:</strong> {error}
        </div>
        <button
          onClick={loadDashboardData}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
        >
          Retry
        </button>
      </div>
    );
  }

  // Check if we have any data at all
  const hasData = occupancy || footfall || dwellTime || demographics;
  
  if (!hasData && !error) {
    return (
      <div className="space-y-4">
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg">
          <strong>No data available.</strong> The dashboard is empty. This could mean:
          <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
            <li>The API endpoints are not returning data</li>
            <li>Check the browser console for API response details</li>
            <li>Verify the API endpoints are correct and accessible</li>
          </ul>
        </div>
        <button
          onClick={loadDashboardData}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
        >
          Refresh Data
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* SiteId Helper */}
      <SiteIdHelper />
      
      {/* Header with Title and Today Button */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Overview</h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition">
          <Calendar size={18} className="text-gray-600" />
          <span className="text-gray-700 font-medium">Today</span>
        </button>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricCard
          title="Live Occupancy"
          value={occupancy?.currentOccupancy ?? 0}
          comparison={occupancy?.comparison}
        />
        <MetricCard
          title="Today's Footfall"
          value={footfall?.todayFootfall?.toLocaleString() ?? '0'}
          comparison={footfall?.comparison}
        />
        <MetricCard
          title="Avg Dwell Time"
          value={dwellTime ? formatDwellTime(dwellTime.averageDwellTime) : '00min 00sec'}
          comparison={dwellTime?.comparison}
        />
      </div>


      {/* Overall Occupancy Chart */}
      <div className="bg-white rounded-lg shadow-sm p-6 relative">
        <h2 className="text-xl font-semibold text-gray-900 mb-6">Overall Occupancy</h2>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={occupancyChartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="time" 
              stroke="#6b7280"
              tick={{ fill: '#6b7280', fontSize: 12 }}
            />
            <YAxis 
              stroke="#6b7280"
              tick={{ fill: '#6b7280', fontSize: 12 }}
              label={{ value: 'Count', angle: -90, position: 'insideLeft', fill: '#6b7280' }}
            />
            <Tooltip />
            <Legend 
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="circle"
            />
            <Area
              type="monotone"
              dataKey="occupancy"
              stroke="#0ea5e9"
              fill="#0ea5e9"
              fillOpacity={0.3}
              name="Occupancy"
            />
            {/* LIVE indicator - vertical line at current time */}
            {occupancyChartData.length > 0 && (
              <ReferenceLine 
                x={occupancyChartData[occupancyChartData.length - 1]?.time} 
                stroke="#ef4444" 
                strokeDasharray="5 5"
                label={{ value: "LIVE", position: "top", fill: "#ef4444", fontSize: 10 }}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Demographics Section */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Demographics</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart of Demographics (Donut) */}
          <div className="bg-white rounded-lg shadow-sm p-6 relative">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Chart of Demographics</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieChartData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={index === 0 ? '#2d7d7d' : '#0ea5e9'}
                    />
                  ))}
                </Pie>
                <text
                  x="50%"
                  y="50%"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="text-sm font-semibold fill-gray-700"
                >
                  Total Crowd 100%
                </text>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            {demographics?.current && (
              <div className="flex items-center justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-teal-light rounded"></div>
                  <span className="text-sm text-gray-700">
                    {Math.round((demographics.current.male / demographics.current.total) * 100)}% Males
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-blue-500 rounded"></div>
                  <span className="text-sm text-gray-700">
                    {Math.round((demographics.current.female / demographics.current.total) * 100)}% Females
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Demographics Analysis (Line Chart) */}
          <div className="bg-white rounded-lg shadow-sm p-6 relative">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Demographics Analysis</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={demographicsChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="time" 
                  stroke="#6b7280"
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                />
                <YAxis 
                  stroke="#6b7280"
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                  label={{ value: 'Count', angle: -90, position: 'insideLeft', fill: '#6b7280' }}
                />
                <Tooltip />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="circle"
                />
                <Line
                  type="monotone"
                  dataKey="male"
                  stroke="#2d7d7d"
                  strokeWidth={2}
                  dot={false}
                  name="Male"
                />
                <Line
                  type="monotone"
                  dataKey="female"
                  stroke="#0ea5e9"
                  strokeWidth={2}
                  dot={false}
                  name="Female"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

    </div>
  );
};


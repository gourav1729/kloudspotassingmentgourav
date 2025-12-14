import { useEffect, useState } from 'react';
import { apiService } from '../services/api';
import { SiteIdHelper } from '../components/SiteIdHelper';
import { getLastDaysRange } from '../utils/time';
import type { EntryExitRecord } from '../types';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

export const Entries: React.FC = () => {
  const [records, setRecords] = useState<EntryExitRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize] = useState(10);

  useEffect(() => {
    loadEntries();
  }, [currentPage]);

  const loadEntries = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('Loading entries...', { page: currentPage, pageSize });
      
      // Get siteId - it should be automatically added by getRequestParams if available
      const siteId = apiService.getSiteId();
      
      if (!siteId) {
        console.warn('siteId not found. The API call may fail if siteId is required.');
      }

      // Get time range - for entries, use last 30 days to show recent entries
      const timeRange = getLastDaysRange(30);

      const response = await apiService.getEntryExit({
        pageNumber: currentPage, // API uses pageNumber, not page
        pageSize,
        ...(siteId ? { siteId } : {}), // Only include siteId if we have it
        ...timeRange, // Add fromUtc and toUtc
      });
      
      console.log('Entries response:', response);
      
      // Transform API response to match our component expectations
      const records: EntryExitRecord[] = (response.records || []).map((record: any) => ({
        personId: record.personId,
        personName: record.personName,
        zoneId: record.zoneId,
        zoneName: record.zoneName,
        severity: record.severity,
        entryUtc: record.entryUtc,
        entryLocal: record.entryLocal,
        exitUtc: record.exitUtc || null,
        exitLocal: record.exitLocal || null,
        dwellMinutes: record.dwellMinutes || 0,
      }));
      
      setRecords(records);
      setTotalPages(response.totalPages || 1);
    } catch (err: any) {
      let errorMessage = err.response?.data?.message || 
                         err.response?.data?.error ||
                         err.message || 
                         'Failed to load entries';
      
      // Check if the error is about missing siteId
      if (errorMessage.toLowerCase().includes('siteid') || 
          errorMessage.toLowerCase().includes('site id')) {
        errorMessage = `Missing siteId: ${errorMessage}. Please check the browser console for login response details, or contact support.`;
      }
      
      setError(errorMessage);
      console.error('Entries load error:', err);
      console.error('Error details:', {
        message: err.message,
        status: err.response?.status,
        data: err.response?.data,
        config: err.config,
      });
      
      // If error mentions siteId, log helpful info
      if (err.response?.data?.message?.toLowerCase().includes('siteid')) {
        console.error('siteId troubleshooting:');
        console.error('- Check localStorage for siteId:', localStorage.getItem('siteId'));
        console.error('- Check login response in console for siteId');
        console.error('- You may need to manually set siteId using: apiService.setSiteId("your-site-id")');
        console.error('- Or run in console: localStorage.setItem("siteId", "your-site-id")');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };


  if (loading && records.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* SiteId Helper */}
      <SiteIdHelper />
      
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Overview</h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition">
          <Calendar size={18} className="text-gray-600" />
          <span className="text-gray-700 font-medium">Today</span>
        </button>
      </div>

      {error && (
        <div className="space-y-4">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            <strong>Error loading entries:</strong> {error}
          </div>
          <button
            onClick={loadEntries}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            Retry
          </button>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  NAME
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  SEX
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  ENTRY
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  EXIT
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  DWELL TIME
                </th>
              </tr>
            </thead>
            <tbody className="bg-white">
              {records.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    No entries found
                  </td>
                </tr>
              ) : (
                records.map((record, index) => {
                  // Extract gender from personName or use a default
                  const gender = record.personName?.toLowerCase().includes('male') || 
                                record.severity?.toLowerCase().includes('male') ? 'Male' :
                                record.personName?.toLowerCase().includes('female') ||
                                record.severity?.toLowerCase().includes('female') ? 'Female' : 
                                index % 2 === 0 ? 'Male' : 'Female';
                  
                  // Format time as "11:05 AM"
                  const formatTimeDisplay = (epochMillis: number) => {
                    const date = new Date(epochMillis);
                    const hours = date.getHours();
                    const minutes = date.getMinutes();
                    const ampm = hours >= 12 ? 'PM' : 'AM';
                    const displayHours = hours % 12 || 12;
                    return `${displayHours}:${String(minutes).padStart(2, '0')} ${ampm}`;
                  };

                  // Format dwell time as "00:20"
                  const formatDwellDisplay = (minutes: number) => {
                    if (minutes <= 0) return '--';
                    const hours = Math.floor(minutes / 60);
                    const mins = minutes % 60;
                    return hours > 0 ? `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}` : `00:${String(mins).padStart(2, '0')}`;
                  };

                  return (
                    <tr key={record.personId || `record-${index}`} className="hover:bg-gray-50 transition border-b border-gray-100">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-gray-600 text-sm font-semibold">
                              {record.personName?.charAt(0).toUpperCase() || '?'}
                            </span>
                          </div>
                          <span className="text-sm font-medium text-gray-900">{record.personName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`text-sm font-medium ${gender === 'Male' ? 'text-blue-600' : 'text-pink-600'}`}>
                          {gender}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {formatTimeDisplay(record.entryUtc)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {record.exitUtc ? formatTimeDisplay(record.exitUtc) : '--'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {formatDwellDisplay(record.dwellMinutes)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-2 py-1 text-gray-700 hover:text-gray-900 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                
                if (totalPages > 5 && i === 4 && currentPage < totalPages - 2) {
                  return (
                    <span key="ellipsis" className="px-2 text-gray-500">
                      ...
                    </span>
                  );
                }
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`px-3 py-1 text-sm font-medium transition ${
                      currentPage === pageNum
                        ? 'text-teal-dark underline'
                        : 'text-gray-700 hover:text-gray-900'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              {totalPages > 5 && currentPage < totalPages - 2 && (
                <>
                  <span className="px-2 text-gray-500">...</span>
                  <button
                    onClick={() => handlePageChange(totalPages)}
                    className={`px-3 py-1 text-sm font-medium transition ${
                      currentPage === totalPages
                        ? 'text-teal-dark underline'
                        : 'text-gray-700 hover:text-gray-900'
                    }`}
                  >
                    {totalPages}
                  </button>
                </>
              )}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-2 py-1 text-gray-700 hover:text-gray-900 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};


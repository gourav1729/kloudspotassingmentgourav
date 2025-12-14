import { useState } from 'react';
import { apiService } from '../services/api';
import { AlertCircle, CheckCircle } from 'lucide-react';

export const SiteIdHelper: React.FC = () => {
  const [siteId, setSiteId] = useState(apiService.getSiteId() || '');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSetSiteId = () => {
    if (siteId.trim()) {
      apiService.setSiteId(siteId.trim());
      setMessage({ type: 'success', text: 'siteId has been set. Please refresh the page.' });
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } else {
      setMessage({ type: 'error', text: 'Please enter a valid siteId' });
    }
  };

  const currentSiteId = apiService.getSiteId();

  if (currentSiteId) {
    return null; // Don't show if siteId is already set
  }

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
        <div className="flex-1">
          <h3 className="font-semibold text-yellow-900 mb-2">siteId Required</h3>
          <p className="text-sm text-yellow-800 mb-3">
            The API requires a siteId parameter. If it wasn't provided in the login response, 
            please enter it manually below.
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={siteId}
              onChange={(e) => {
                setSiteId(e.target.value);
                setMessage(null);
              }}
              placeholder="Enter siteId"
              className="flex-1 px-3 py-2 border border-yellow-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500"
            />
            <button
              onClick={handleSetSiteId}
              className="px-4 py-2 bg-yellow-600 text-white rounded-md text-sm font-medium hover:bg-yellow-700 transition"
            >
              Set siteId
            </button>
          </div>
          {message && (
            <div className={`mt-2 flex items-center gap-2 text-sm ${
              message.type === 'success' ? 'text-green-700' : 'text-red-700'
            }`}>
              {message.type === 'success' ? (
                <CheckCircle className="w-4 h-4" />
              ) : (
                <AlertCircle className="w-4 h-4" />
              )}
              <span>{message.text}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};


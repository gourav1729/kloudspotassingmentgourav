# Troubleshooting: Dashboard Loading Issues

## Common Reasons for Dashboard Stuck on Loading

### 1. **API Timeout (30 seconds)**
**Symptoms:** Dashboard shows "Loading..." then times out after 30 seconds
**Possible Causes:**
- API server is slow or overloaded
- Network connectivity issues
- API server is down or unreachable
- CORS blocking the requests

**How to Check:**
- Open Browser DevTools (F12) → Network tab
- Look for requests to `/api/analytics/*`
- Check if they show as "pending" then fail
- Check the status code (should be 200, but might be 0 or failed)

### 2. **Simulation Not Running**
**Symptoms:** API calls timeout or return empty data
**Solution:** The code now auto-starts the simulation, but you can manually check:
- Open browser console
- Look for: `"Simulation started/checked"` or errors
- The simulation endpoint is: `GET /api/sim/start`

### 3. **Missing siteId**
**Symptoms:** API returns 400 error with "siteId required"
**Solution:** The code now auto-fetches siteId from `/api/sites`, but check:
- Browser console should show: `"✓ siteId fetched and stored: ..."`
- Check localStorage: `localStorage.getItem('siteId')`
- If missing, the code will try to fetch it automatically

### 4. **Missing Time Parameters (fromUtc/toUtc)**
**Symptoms:** API returns 400 error with "fromUtc required"
**Solution:** Already fixed - all API calls now include:
- `fromUtc`: Start timestamp (epoch milliseconds)
- `toUtc`: End timestamp (epoch milliseconds)

### 5. **Authentication Issues**
**Symptoms:** API returns 401 Unauthorized
**How to Check:**
- Verify token exists: `localStorage.getItem('authToken')`
- Check if token is expired
- Try logging out and logging back in

### 6. **CORS (Cross-Origin Resource Sharing) Issues**
**Symptoms:** Requests fail immediately, console shows CORS errors
**How to Check:**
- Browser console will show: `"Access to fetch at ... has been blocked by CORS policy"`
- Network tab shows failed requests with CORS errors
**Note:** This is a server-side configuration issue

### 7. **Network Connectivity**
**Symptoms:** Requests never complete, no response
**How to Check:**
- Check internet connection
- Try accessing the API directly: `https://hiring-dev.internal.kloudspot.com/api/health`
- Check if you're behind a firewall/proxy

### 8. **API Server Issues**
**Symptoms:** All requests timeout or fail
**How to Check:**
- Test the health endpoint: `GET /api/health`
- Check if the API server is running
- Contact API provider if server is down

## Diagnostic Steps

### Step 1: Check Browser Console
Open DevTools (F12) → Console tab and look for:
- `"=== RUNNING DIAGNOSTICS ==="` - Shows diagnostic results
- `"API: getDwellTime - Request params:"` - Shows what's being sent
- Any error messages with details

### Step 2: Check Network Tab
Open DevTools (F12) → Network tab:
1. Filter by "XHR" or "Fetch"
2. Look for requests to `/api/analytics/*`
3. Check:
   - Status code (200 = success, 400/401/500 = error, pending = timeout)
   - Request payload (click on request → Payload tab)
   - Response (if any)

### Step 3: Check Request Parameters
In the console, you should see logs like:
```json
{
  "siteId": "SITE-AE-DXB-001",
  "fromUtc": 1734192000000,
  "toUtc": 1734278399999
}
```

Verify:
- ✅ `siteId` is present and valid
- ✅ `fromUtc` is a number (epoch milliseconds)
- ✅ `toUtc` is a number (epoch milliseconds)
- ✅ `toUtc` > `fromUtc`

### Step 4: Test API Manually
Open browser console and run:
```javascript
// Test health endpoint
fetch('https://hiring-dev.internal.kloudspot.com/api/health')
  .then(r => r.json())
  .then(console.log)
  .catch(console.error);

// Test with auth
const token = localStorage.getItem('authToken');
fetch('https://hiring-dev.internal.kloudspot.com/api/health/secure', {
  headers: { 'Authorization': `Bearer ${token}` }
})
  .then(r => r.json())
  .then(console.log)
  .catch(console.error);
```

## Quick Fixes

### Fix 1: Restart Simulation
```javascript
// In browser console
fetch('https://hiring-dev.internal.kloudspot.com/api/sim/start', {
  headers: { 'Authorization': `Bearer ${localStorage.getItem('authToken')}` }
})
```

### Fix 2: Manually Set siteId
```javascript
// In browser console
localStorage.setItem('siteId', 'SITE-AE-DXB-001');
// Then refresh the page
```

### Fix 3: Clear and Re-login
```javascript
// In browser console
localStorage.clear();
// Then go to login page and log in again
```

## What the Code Does Automatically

1. ✅ **Auto-fetches siteId** - If missing, fetches from `/api/sites`
2. ✅ **Auto-starts simulation** - Calls `/api/sim/start` on dashboard load
3. ✅ **Includes time parameters** - All analytics calls include `fromUtc` and `toUtc`
4. ✅ **Handles partial failures** - Uses `Promise.allSettled` so one failure doesn't block others
5. ✅ **30-second timeout** - Prevents infinite loading
6. ✅ **Detailed logging** - Console shows exactly what's happening

## Still Having Issues?

1. **Check the console** - Look for error messages
2. **Check the Network tab** - See what requests are being made
3. **Run diagnostics** - The code now runs diagnostics automatically on load
4. **Share the console output** - The logs will show exactly what's failing


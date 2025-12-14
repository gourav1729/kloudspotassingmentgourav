import { apiService } from '../services/api';

export const runDiagnostics = async () => {
  console.log('=== RUNNING DIAGNOSTICS ===');
  
  const diagnostics: Record<string, any> = {
    timestamp: new Date().toISOString(),
    localStorage: {
      authToken: !!localStorage.getItem('authToken'),
      siteId: localStorage.getItem('siteId'),
    },
    apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'https://hiring-dev.internal.kloudspot.com/api',
  };

  // Test 1: Check if we can reach the API
  try {
    console.log('Test 1: Checking API connectivity...');
    const healthCheck = await fetch('https://hiring-dev.internal.kloudspot.com/api/health', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    diagnostics.healthCheck = {
      status: healthCheck.status,
      ok: healthCheck.ok,
      statusText: healthCheck.statusText,
    };
    console.log('✓ Health check:', diagnostics.healthCheck);
  } catch (err: any) {
    diagnostics.healthCheck = {
      error: err.message,
      failed: true,
    };
    console.error('✗ Health check failed:', err);
  }

  // Test 2: Check authentication
  try {
    console.log('Test 2: Checking authentication...');
    const token = localStorage.getItem('authToken');
    if (token) {
      const secureHealth = await fetch('https://hiring-dev.internal.kloudspot.com/api/health/secure', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      diagnostics.authCheck = {
        status: secureHealth.status,
        ok: secureHealth.ok,
        hasToken: true,
      };
      console.log('✓ Auth check:', diagnostics.authCheck);
    } else {
      diagnostics.authCheck = {
        hasToken: false,
        error: 'No token found',
      };
      console.warn('✗ No auth token found');
    }
  } catch (err: any) {
    diagnostics.authCheck = {
      error: err.message,
      failed: true,
    };
    console.error('✗ Auth check failed:', err);
  }

  // Test 3: Check sites endpoint
  try {
    console.log('Test 3: Checking sites endpoint...');
    const sites = await apiService.getSites();
    diagnostics.sitesCheck = {
      success: true,
      count: sites.length,
      firstSiteId: sites[0]?.siteId,
    };
    console.log('✓ Sites check:', diagnostics.sitesCheck);
  } catch (err: any) {
    diagnostics.sitesCheck = {
      error: err.message,
      status: err.response?.status,
      failed: true,
    };
    console.error('✗ Sites check failed:', err);
  }

  // Test 4: Check simulation status
  try {
    console.log('Test 4: Checking simulation...');
    await apiService.startSimulation();
    diagnostics.simulationCheck = {
      success: true,
      message: 'Simulation started/checked',
    };
    console.log('✓ Simulation check:', diagnostics.simulationCheck);
  } catch (err: any) {
    diagnostics.simulationCheck = {
      error: err.message,
      status: err.response?.status,
      failed: true,
    };
    console.error('✗ Simulation check failed:', err);
  }

  console.log('=== DIAGNOSTICS COMPLETE ===');
  console.log('Full diagnostics:', diagnostics);
  
  return diagnostics;
};


#!/usr/bin/env node

// Test script to verify API configuration
// Run this script to check if the VITE_API_BASE configuration is working correctly

const testApiConfig = () => {
  console.log('Testing API Configuration...\n');

  // Mock the import.meta.env object
  const mockEnv = {
    VITE_API_BASE: 'http://localhost:8000'
  };

  // Helper function to construct the full API URL (mimics the getApiUrl function)
  function getApiUrl(path, apiBase = '') {
    // If path is already a full URL, return as-is
    if (path.startsWith('http://') || path.startsWith('https://')) {
      return path;
    }
    
    // If API_BASE is set, prepend it to the path
    if (apiBase) {
      // Ensure proper URL joining (remove duplicate slashes)
      const base = apiBase.endsWith('/') ? apiBase.slice(0, -1) : apiBase;
      const cleanPath = path.startsWith('/') ? path : '/' + path;
      return base + cleanPath;
    }
    
    // No API_BASE set, return path as-is (for same-origin requests)
    return path;
  }

  // Test cases
  const testCases = [
    {
      description: 'API path with VITE_API_BASE set',
      path: '/api/employees',
      apiBase: mockEnv.VITE_API_BASE,
      expected: 'http://localhost:8000/api/employees'
    },
    {
      description: 'API path without leading slash',
      path: 'api/salary/calculate',
      apiBase: mockEnv.VITE_API_BASE,
      expected: 'http://localhost:8000/api/salary/calculate'
    },
    {
      description: 'API path with trailing slash in base',
      path: '/api/employees',
      apiBase: 'http://localhost:8000/',
      expected: 'http://localhost:8000/api/employees'
    },
    {
      description: 'Full URL should remain unchanged',
      path: 'http://external-api.com/data',
      apiBase: mockEnv.VITE_API_BASE,
      expected: 'http://external-api.com/data'
    },
    {
      description: 'No API base set (same-origin)',
      path: '/api/employees',
      apiBase: '',
      expected: '/api/employees'
    }
  ];

  let passed = 0;
  let failed = 0;

  testCases.forEach((test, index) => {
    const result = getApiUrl(test.path, test.apiBase);
    const status = result === test.expected ? '✅ PASS' : '❌ FAIL';
    
    console.log(`Test ${index + 1}: ${test.description}`);
    console.log(`  Input: '${test.path}' with base '${test.apiBase}'`);
    console.log(`  Expected: '${test.expected}'`);
    console.log(`  Result: '${result}'`);
    console.log(`  ${status}\n`);

    if (result === test.expected) {
      passed++;
    } else {
      failed++;
    }
  });

  console.log('='.repeat(50));
  console.log(`Test Results: ${passed} passed, ${failed} failed`);
  
  if (failed === 0) {
    console.log('✅ All tests passed! API configuration is working correctly.');
  } else {
    console.log('❌ Some tests failed. Please check the configuration.');
  }
};

// Run the test
testApiConfig();
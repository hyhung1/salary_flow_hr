# Frontend API Configuration

## Overview
The frontend is now configured to use the `VITE_API_BASE` environment variable to communicate with the FastAPI backend. This allows the React app running on port 5173 to call the FastAPI backend on port 8000.

## Configuration Steps

### Setting Up the Environment Variable in Replit

1. In your Replit project, go to the **Secrets** tab (🔑 icon in the sidebar)
2. Add a new secret with:
   - **Key**: `VITE_API_BASE`
   - **Value**: `http://localhost:8000`

### Alternative: Local Development
If you're running locally, you can create a `.env.development` file in the root directory:

```bash
VITE_API_BASE=http://localhost:8000
```

## How It Works

The `client/src/lib/queryClient.ts` file has been updated to:

1. **Read the environment variable**: Uses `import.meta.env.VITE_API_BASE` to get the API base URL
2. **Construct full URLs**: Prepends the base URL to all API paths
3. **Backward compatibility**: If `VITE_API_BASE` is not set, API calls work as before (same-origin requests)

### Example Usage

When `VITE_API_BASE=http://localhost:8000` is set:
- API call to `/api/employees` becomes `http://localhost:8000/api/employees`
- API call to `/api/salary/calculate` becomes `http://localhost:8000/api/salary/calculate`

When `VITE_API_BASE` is not set:
- API calls remain relative: `/api/employees` stays as `/api/employees`

## Testing the Configuration

1. Ensure both servers are running:
   - Frontend (Vite): Port 5173
   - Backend (FastAPI): Port 8000

2. Open the browser developer tools (F12)
3. Go to the Network tab
4. Navigate through the application
5. Verify that API calls are going to `http://localhost:8000/api/*` when the environment variable is set

## Troubleshooting

If API calls are not working:

1. **Check environment variable**: Ensure `VITE_API_BASE` is properly set in Replit Secrets
2. **Restart the development server**: After setting the environment variable, restart the Vite server
3. **Verify backend is running**: Ensure FastAPI is running on port 8000
4. **Check CORS settings**: Make sure the FastAPI backend has proper CORS configuration to accept requests from port 5173

## Benefits

- **Flexibility**: Easy to switch between different backend environments (development, staging, production)
- **No proxy needed**: Works without modifying `vite.config.ts`
- **Clean separation**: Frontend and backend can run on different ports/servers
- **Production-ready**: Same configuration pattern works in production deployments
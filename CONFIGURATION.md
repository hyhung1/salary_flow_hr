# SalaryFlow Configuration Guide

## Backend Configuration

The SalaryFlow application supports two backend configurations:

### Option 1: FastAPI Backend (Default)
- Backend runs on port 23000
- Start using: `python start_fastapi.py` or `start_servers.bat`
- The frontend is configured in `vite.config.ts` to connect to `http://localhost:23000`

### Option 2: TypeScript Express Backend
- Backend runs on the same port as frontend
- Start using: `npm run dev`
- To use this, comment out the `define` section in `vite.config.ts`

## Environment Variables

You can override the default configuration by creating a `.env.local` file:

```bash
# To use FastAPI backend
VITE_API_BASE=http://localhost:23000

# To use Express backend (or different port)
VITE_API_BASE=http://localhost:3000
```

## Starting the Application

### For FastAPI Backend (Recommended):
1. Run `start_servers.bat` (Windows) or manually start:
   - `python start_fastapi.py` (FastAPI on port 23000)
   - `npx vite --port 12000` (Frontend on port 12000)
2. Access the app at: `http://localhost:12000`

### For Express Backend:
1. Comment out the `define` section in `vite.config.ts`
2. Run `npm run dev`
3. Access the app at: `http://localhost:3000`

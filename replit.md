# VIVN Salary Calculator

## Overview

This is a professional Vietnamese salary calculation application with a React frontend and dual backend support (Node.js/Express and Python/FastAPI). The system calculates employee salaries according to Vietnamese tax laws, including progressive personal income tax, social insurance contributions, and various allowances. It features a modern UI with shadcn/ui components and provides functionality to calculate, store, and export salary calculations in JSON format.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Updates

### Excel Upload Feature (September 17, 2025)
- Added Excel file upload functionality to import multiple employees at once
- Flexible column name matching to handle various Excel formats (with/without spaces)
- Support for Vietnamese column headers like "Allowance tính thuế" and "Trừ Adv"
- Automatic salary calculation for imported employees
- Automatic data validation and error reporting for failed rows
- Click-to-fill feature: clicking any employee row populates the salary form

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for fast development
- **UI Library**: shadcn/ui components with Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **State Management**: TanStack Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe forms

### Backend Architecture  

#### Python/FastAPI Backend (Primary)
- **Runtime**: Python 3.11 with FastAPI framework
- **Language**: Python with type hints and Pydantic validation
- **API Design**: RESTful endpoints matching Express API structure
- **Validation**: Pydantic models for runtime type validation and serialization
- **Storage**: In-memory storage implementation with same interface
- **Server**: Uvicorn ASGI server for development and production
- **Port**: Runs on port 8000 by default

#### Node.js/Express Backend (Legacy)
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for type safety across the full stack
- **API Design**: RESTful endpoints for salary calculations and data export
- **Validation**: Zod schemas for runtime type validation
- **Storage**: In-memory storage with interface abstraction for future database integration
- **Build System**: ESBuild for production builds with ES modules
- **Port**: Runs on port 23000 by default

### Data Storage Solutions
- **Current**: In-memory storage using Map data structures for development
- **Database Ready**: Drizzle ORM configured for PostgreSQL with Neon serverless database
- **Schema**: Shared TypeScript schemas between client and server using Zod
- **Migrations**: Drizzle Kit for database schema management

### Tax Calculation Engine
- **Progressive Tax**: Vietnamese personal income tax brackets (5% to 35%)
- **Deductions**: Personal relief (11M VND) and dependent allowances (4.4M VND each)
- **Insurance**: Employee social insurance contributions (10.5% of salary)
- **Overtime**: Configurable overtime rates (1.5x, 2.0x, 3.0x) with separate tax treatment
- **Export**: JSON export functionality for payroll integration

### Development Tools
- **Hot Reload**: Vite development server with HMR
- **Type Checking**: TypeScript strict mode with path aliases
- **Code Quality**: ESLint and Prettier configuration
- **Replit Integration**: Custom plugins for development environment

## Running the Application

### Running the Python/FastAPI Backend
```bash
# Option 1: Using the run script
PORT=8000 python backend/run.py

# Option 2: Using uvicorn directly
uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Running the Node.js/Express Backend
```bash
npm run dev
```

### Frontend Configuration
- The frontend can connect to either backend
- Set VITE_API_BASE=http://localhost:8000 to use FastAPI backend
- Leave VITE_API_BASE unset to use Express backend on same port

## External Dependencies

### Python Backend Dependencies
- **fastapi**: Modern web framework for building APIs
- **uvicorn**: ASGI server for FastAPI
- **pydantic**: Data validation using Python type annotations
- **python-multipart**: Form data support
- **httpx**: HTTP client for testing

### UI Framework Dependencies
- **@radix-ui/***: Accessible UI primitives for complex components
- **shadcn/ui**: Pre-built component library with consistent design
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant management for components
- **lucide-react**: Icon library for consistent iconography

### Data Management
- **@tanstack/react-query**: Server state synchronization and caching
- **react-hook-form**: Performant forms with minimal re-renders
- **@hookform/resolvers**: Validation resolver for Zod integration
- **zod**: Schema validation library for runtime type safety

### Database & ORM
- **drizzle-orm**: Type-safe ORM for PostgreSQL
- **drizzle-zod**: Integration between Drizzle and Zod schemas
- **@neondatabase/serverless**: Neon PostgreSQL serverless driver
- **drizzle-kit**: Database migration and introspection tools

### Development Infrastructure
- **vite**: Fast build tool and development server
- **@vitejs/plugin-react**: React integration for Vite
- **tsx**: TypeScript execution for development
- **@replit/vite-plugin-***: Replit-specific development tools

### Utility Libraries
- **date-fns**: Date manipulation and formatting
- **clsx**: Conditional className utility
- **wouter**: Lightweight client-side routing
- **nanoid**: Unique ID generation for records
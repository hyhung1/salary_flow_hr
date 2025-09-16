# Vietnam Salary Calculator

## Overview

This is a professional Vietnamese salary calculation application built with React and Express.js. The system calculates employee salaries according to Vietnamese tax laws, including progressive personal income tax, social insurance contributions, and various allowances. It features a modern UI with shadcn/ui components and provides functionality to calculate, store, and export salary calculations in JSON format.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for fast development
- **UI Library**: shadcn/ui components with Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with custom design tokens and CSS variables
- **State Management**: TanStack Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe forms

### Backend Architecture  
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for type safety across the full stack
- **API Design**: RESTful endpoints for salary calculations and data export
- **Validation**: Zod schemas for runtime type validation
- **Storage**: In-memory storage with interface abstraction for future database integration
- **Build System**: ESBuild for production builds with ES modules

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

## External Dependencies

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
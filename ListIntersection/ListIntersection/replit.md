# Overview

This is a full-stack web application built for finding intersections between two lists of text items. The application allows users to input two lists (either comma-separated or newline-separated), configure comparison options (case sensitivity and whitespace trimming), and receive detailed analysis showing common items, unique items in each list, and statistical information about the intersection.

The application is built with a React frontend using TypeScript and shadcn/ui components, an Express.js backend with TypeScript, and uses Drizzle ORM for database operations with PostgreSQL. It follows a modern full-stack architecture with shared schema definitions and type safety throughout.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for build tooling
- **UI Library**: shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management
- **Build System**: Vite with hot module replacement and development server integration

## Backend Architecture
- **Framework**: Express.js with TypeScript for the REST API server
- **Database ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **Validation**: Zod schemas for request/response validation and type inference
- **Session Management**: In-memory storage with interface abstraction for future database integration
- **Development Integration**: Custom Vite middleware for seamless full-stack development

## Data Storage Solutions
- **Database**: PostgreSQL configured through Neon Database serverless connection
- **ORM**: Drizzle ORM with schema-first approach and automatic TypeScript type generation
- **Migration System**: Drizzle Kit for database migrations and schema management
- **Storage Abstraction**: Interface-based storage layer supporting both in-memory and database implementations

## Authentication and Authorization
- **Current Implementation**: Basic user model with username/password authentication schema
- **Session Storage**: Connect-pg-simple for PostgreSQL-backed session storage
- **Security**: Prepared for cookie-based session management with secure defaults

## External Dependencies
- **Database Service**: Neon Database (@neondatabase/serverless) for PostgreSQL hosting
- **UI Components**: Extensive Radix UI component collection for accessible, unstyled components
- **Styling**: Tailwind CSS with custom design system using CSS variables for theming
- **Development Tools**: Replit-specific plugins for runtime error handling and development environment integration
- **Date Handling**: date-fns for date manipulation and formatting
- **Icons**: Lucide React for consistent iconography throughout the application

## Key Design Patterns
- **Shared Schema**: Common TypeScript types and Zod schemas shared between frontend and backend
- **Type Safety**: End-to-end TypeScript with strict type checking and inference
- **Component Architecture**: Modular UI components with consistent styling through design tokens
- **API Design**: RESTful endpoints with standardized error handling and response formatting
- **Development Experience**: Hot reloading, runtime error overlays, and integrated development tools
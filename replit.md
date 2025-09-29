# Discord Bot Dashboard

## Overview

This is a full-stack web application for managing a Discord bot with an Arabic interface. The project provides a comprehensive dashboard for bot administration, including command management, ticket systems, staff applications, and various moderation features. The application is built with React on the frontend and Express on the backend, utilizing a PostgreSQL database for data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **UI Components**: Shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with a dark theme optimized for Arabic content (RTL support)
- **State Management**: TanStack React Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation
- **Build Tool**: Vite with custom configuration for development and production

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database ORM**: Drizzle ORM with PostgreSQL
- **API Pattern**: RESTful API endpoints organized by feature
- **Development**: Hot reload with Vite middleware in development mode
- **Error Handling**: Centralized error handling middleware
- **Logging**: Custom request/response logging for API endpoints

### Database Design
- **ORM**: Drizzle ORM with type-safe database operations
- **Schema**: Centralized schema definitions in shared directory
- **Tables**: 
  - Bot commands with categorization and usage tracking
  - Ticket system with categories and status management
  - Staff applications with approval workflow
  - Bot configuration per server
  - Server statistics tracking
  - User management
- **Migrations**: Drizzle migrations stored in dedicated migrations folder

### Data Models
The application manages several core entities:
- **BotCommand**: Stores Discord bot commands with permissions and categories
- **TicketCategory**: Defines support ticket types with emojis and descriptions
- **Ticket**: Tracks individual support tickets with status and assignment
- **StaffApplication**: Manages staff recruitment with approval workflow
- **BotConfig**: Per-server bot configuration settings
- **ServerStats**: Real-time server metrics and analytics
- **User**: User profiles and authentication data

### API Structure
The REST API follows resource-based routing:
- `/api/commands` - Bot command management
- `/api/ticket-categories` - Ticket category configuration
- `/api/tickets` - Support ticket operations
- `/api/staff-applications` - Staff application workflow
- `/api/config` - Bot configuration management
- `/api/stats` - Server statistics and analytics

### Authentication & Authorization
The application includes infrastructure for user authentication and role-based permissions, with session management and secure API endpoints.

### UI/UX Design
- **Theme**: Dark mode optimized for Discord-like experience
- **Internationalization**: Arabic language interface with RTL layout support
- **Responsive**: Mobile-first design with adaptive layouts
- **Accessibility**: ARIA-compliant components from Radix UI
- **Interactive Elements**: Command execution buttons, modal dialogs, and real-time status indicators

## External Dependencies

### Database
- **PostgreSQL**: Primary database using Neon serverless PostgreSQL
- **Connection**: Environment-based database URL configuration
- **Session Store**: PostgreSQL session storage with connect-pg-simple

### Development Tools
- **Replit Integration**: Custom Vite plugins for Replit development environment
- **TypeScript**: Full type safety across frontend, backend, and shared code
- **ESBuild**: Production bundling for server-side code
- **PostCSS**: CSS processing with Tailwind and Autoprefixer

### UI Libraries
- **Radix UI**: Comprehensive set of accessible React components
- **Lucide React**: Icon library for consistent iconography
- **Embla Carousel**: Touch-friendly carousel components
- **React Day Picker**: Date selection components

### Utility Libraries
- **Zod**: Runtime type validation for API requests and forms
- **Date-fns**: Date manipulation and formatting
- **Class Variance Authority**: Type-safe CSS class management
- **CLSX**: Conditional CSS class composition
- **Nanoid**: Unique ID generation

### Form Management
- **React Hook Form**: Performant form handling with minimal re-renders
- **Hookform Resolvers**: Zod integration for form validation
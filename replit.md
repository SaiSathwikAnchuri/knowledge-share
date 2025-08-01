# Knowledge Transfer Platform

## Overview

This is a comprehensive Knowledge Transfer Platform designed to centralize and contextualize technical knowledge across software organizations. The platform provides a unified interface for developers and team members to access documentation, decisions, GitHub activity, meeting notes, and Q&A resources. Built with a modern full-stack architecture, it features a responsive React frontend with ShadCN UI components and an Express.js backend with PostgreSQL database integration.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript for type safety and modern development practices
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Components**: ShadCN UI library built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with custom CSS variables for theming and dark mode support
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for REST API development
- **Language**: TypeScript for consistent type safety across the stack
- **API Design**: RESTful endpoints for knowledge items, questions, answers, and user management
- **Error Handling**: Centralized error middleware with proper HTTP status codes
- **Development**: Hot reload with Vite integration for seamless development experience

### Data Storage
- **Database**: PostgreSQL for robust relational data storage
- **ORM**: Drizzle ORM for type-safe database queries and schema management
- **Connection**: Neon Database serverless PostgreSQL for cloud-native deployment
- **Schema**: Well-structured tables for users, knowledge items, questions, answers, and onboarding data
- **Validation**: Zod schema validation for runtime type checking and data integrity

### Authentication & Authorization
- **Session Management**: Express sessions with PostgreSQL session store for persistent user sessions
- **User Roles**: Role-based access control with different permission levels (developer, admin, etc.)
- **Security**: Proper session configuration and CSRF protection considerations

### Component Architecture
- **Layout System**: Modular layout components with collapsible sidebar and responsive design
- **Theme System**: Context-based theme provider supporting light/dark modes with localStorage persistence
- **Reusable Components**: Comprehensive UI component library with consistent styling and behavior
- **Page Structure**: Feature-based page organization for dashboard, search, onboarding, Q&A, and document viewing

### Knowledge Management Features
- **Search Functionality**: Advanced search with filtering by source type, tags, and teams
- **Content Types**: Support for documentation, decisions, GitHub activity, meeting notes, and Q&A
- **GitHub Integration**: Real-time data fetching from GitHub repositories, issues, pull requests, and commits
- **Document Viewer**: Enhanced markdown rendering with syntax highlighting and inline commenting
- **Onboarding System**: Guided step-by-step onboarding paths for new team members
- **Progress Tracking**: User progress monitoring for onboarding and knowledge consumption
- **Content Organization**: Tag-based categorization and team-based content filtering

### Enhanced Document/PR Viewer Features
- **Beautiful Markdown Rendering**: Custom styled headings, blockquotes, lists, and links
- **Syntax Highlighted Code**: Line-numbered code blocks with copy-to-clipboard functionality
- **Inline Comments**: Click on any line number to add contextual comments (read-only display)
- **Comment Threading**: Support for replies and threaded discussions on code/document lines
- **Code Interaction**: Hover effects, line highlighting, and comment indicators
- **Responsive Layout**: Side-by-side content and comments with sticky sidebar
- **External Links**: Direct links to source repositories and documents

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL database connection and query execution
- **drizzle-orm**: Type-safe ORM for database operations and query building
- **drizzle-kit**: Database migration and schema management tooling

### UI and Styling
- **@radix-ui/react-***: Comprehensive set of accessible UI primitives for dialogs, forms, navigation
- **tailwindcss**: Utility-first CSS framework for rapid UI development
- **class-variance-authority**: Utility for creating component variants with Tailwind classes
- **lucide-react**: Modern icon library for consistent iconography

### State Management and Data Fetching
- **@tanstack/react-query**: Server state management, caching, and synchronization
- **react-hook-form**: Performant forms with easy validation and error handling
- **@hookform/resolvers**: Form validation resolvers for various schema libraries

### Development and Build Tools
- **vite**: Fast build tool and development server with hot module replacement
- **typescript**: Static type checking for improved code quality and developer experience
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay for better debugging
- **@replit/vite-plugin-cartographer**: Enhanced development experience in Replit environment

### Additional Libraries
- **react-markdown**: Markdown rendering for documentation and content display
- **date-fns**: Date manipulation and formatting utilities
- **nanoid**: Secure URL-friendly unique ID generation
- **zod**: Runtime type validation and schema definition
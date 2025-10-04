# Video Player Application

## Overview

This is a modern web application for streaming and managing video content. Built with React, Express, and TypeScript, the application provides a video player interface with URL-based streaming capabilities, playback history tracking, and a responsive UI. The app uses JW Player for adaptive bitrate streaming and supports URL parameter-based video loading for easy sharing.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack**
- **Framework**: React with TypeScript, using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with a dark theme design system
- **State Management**: TanStack Query (React Query) for server state
- **Routing**: Wouter for client-side routing

**Design Decisions**
- **Component Structure**: Modular component design with separation between UI components (`/components/ui`) and feature components (`/components`)
- **Dark Theme**: Application uses a consistent dark color scheme defined through CSS variables, providing a cinema-like viewing experience
- **Responsive Design**: Mobile-first approach with breakpoint-aware components using custom hooks like `useIsMobile`

**Key Components**
- `VideoPlayer`: Manages JW Player integration and video playback
- `UrlInput`: Handles video URL input and validation
- `VideoHistory`: Displays and manages watched video history
- `VideoStats`: Shows real-time playback statistics

### Backend Architecture

**Technology Stack**
- **Runtime**: Node.js with Express
- **Database ORM**: Drizzle ORM configured for PostgreSQL
- **Database Provider**: Neon Database serverless PostgreSQL
- **Type Safety**: Shared TypeScript schemas between client and server

**API Design**
- RESTful API endpoints under `/api` prefix
- CORS enabled for video streaming support
- Request/response logging middleware for API monitoring
- Raw body capture for webhook/payment integrations

**API Endpoints**
- `GET /api/video-history` - Retrieve user's video watch history
- `POST /api/video-history` - Add video to watch history
- `DELETE /api/video-history` - Clear all watch history

**Storage Strategy**
- In-memory storage (`MemStorage`) for development/fallback
- Database storage ready via Drizzle ORM schema
- Interface-based storage design (`IStorage`) allows easy swapping between implementations

### Database Schema

**Tables**
- `video_history`: Tracks watched videos with columns:
  - `id`: UUID primary key (auto-generated)
  - `video_url`: Full URL of the video
  - `title`: Display title of the video
  - `watched_at`: Timestamp of when video was watched

**ORM Configuration**
- Drizzle ORM with TypeScript schema definitions
- Schema validation using Zod integration (`drizzle-zod`)
- Migration support through `drizzle-kit`
- PostgreSQL dialect with connection via `DATABASE_URL` environment variable

### External Dependencies

**Video Player**
- **JW Player**: Third-party video player library (CDN: `cdn.jwplayer.com`)
  - License key required for operation
  - Provides adaptive bitrate streaming
  - Supports multiple video formats (MP4, WebM, OGG, HLS)
  - Real-time playback statistics and quality adjustment

**Database**
- **Neon Database**: Serverless PostgreSQL provider
  - Connection via `@neondatabase/serverless` client
  - Requires `DATABASE_URL` environment variable
  - Serverless architecture for automatic scaling

**UI Component Libraries**
- **Radix UI**: Unstyled, accessible component primitives
  - Dialog, Dropdown, Toast, Tabs, and 20+ other components
  - Full keyboard navigation and ARIA compliance
- **shadcn/ui**: Pre-styled Radix components with Tailwind
  - "New York" style variant configured
  - Customizable through `components.json`

**Utility Libraries**
- **date-fns**: Date formatting and manipulation
- **class-variance-authority**: Variant-based component styling
- **clsx** + **tailwind-merge**: Conditional className management

**Development Tools**
- **Vite**: Fast frontend build tool with HMR
- **Replit Plugins**: Runtime error overlay, cartographer (code navigation), dev banner
- **esbuild**: Backend bundling for production builds

**Session Management**
- **connect-pg-simple**: PostgreSQL session store for Express
  - Configured for potential session-based authentication
  - Currently not actively used in routing
# Student Portal - Unified Academic Companion

## Overview

A comprehensive MERN stack Student Companion Portal featuring web and mobile applications with advanced features like blockchain-verified certificates, gamification, predictive analytics, and chatbot integration. The system provides a unified platform for students to manage their academic life including fees, library resources, hostel accommodations, examinations, placement opportunities, and achievements.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Web Application**: React + Vite + TypeScript with TailwindCSS for styling
- **Mobile Application**: React Native with Expo for cross-platform mobile development
- **UI Components**: Radix UI components with shadcn/ui design system
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Styling**: TailwindCSS with CSS variables for theming support

### Backend Architecture
- **Server Framework**: Express.js with TypeScript for type safety
- **Database Layer**: Drizzle ORM configured for PostgreSQL (with Neon serverless database)
- **Authentication**: Passport.js with local strategy using session-based authentication
- **In-Memory Storage**: Custom storage implementation with seeded mock data for development
- **API Design**: RESTful endpoints organized by feature domains

### Core Feature Modules
- **Authentication System**: Role-based access control (Student/Admin) with secure password hashing
- **Fee Management**: Payment processing, due date tracking, and receipt generation
- **Library System**: Book catalog, borrowing/returning with QR code integration
- **Hostel Management**: Room allocation, facility tracking, and requests
- **Examination System**: Schedule management, results, and venue information
- **Placement Portal**: Job postings, applications, and resume management
- **Certificate Verification**: Blockchain-based certificate issuance with QR code verification
- **Gamification**: Points system, achievements, badges, and leaderboards
- **Analytics**: Risk assessment based on GPA, attendance, and fee status

### Data Architecture
- **Schema Definition**: Shared TypeScript schemas with Zod validation
- **Database Models**: Mongoose models for MongoDB integration (prepared but using in-memory storage)
- **Data Validation**: Comprehensive input validation using Zod schemas
- **Type Safety**: End-to-end TypeScript types from database to frontend

### Security & Authentication
- **Password Security**: Scrypt-based password hashing with salt
- **Session Management**: Express sessions with secure cookie configuration
- **Protected Routes**: Middleware-based route protection with role validation
- **Input Sanitization**: Zod schema validation for all API inputs

### Advanced Features
- **QR Code Generation**: Dynamic QR codes for books and certificates
- **Blockchain Integration**: SHA256 hashing for certificate verification
- **Risk Analytics**: Rule-based predictive analytics for student performance
- **Mobile Integration**: Camera-based QR scanning and push notifications
- **Chatbot Integration**: WhatsApp and Telegram webhook support

## External Dependencies

### Core Framework Dependencies
- **Database**: Neon serverless PostgreSQL with Drizzle ORM
- **Authentication**: Passport.js with session management
- **Validation**: Zod for schema validation and type safety
- **File Processing**: QRCode library for generating verification codes

### UI/UX Dependencies
- **Component Library**: Radix UI primitives for accessible components
- **Styling Framework**: TailwindCSS with PostCSS processing
- **Form Handling**: React Hook Form with Hookform resolvers
- **State Management**: TanStack Query for server state synchronization

### Mobile-Specific Dependencies
- **Expo SDK**: Complete development platform for React Native
- **Camera Integration**: Expo Camera for QR code scanning
- **Push Notifications**: Expo Notifications for real-time alerts
- **Navigation**: React Navigation for mobile screen management
- **UI Components**: React Native Paper for material design components

### Development Tools
- **Build System**: Vite for fast development and optimized builds
- **TypeScript**: Full type safety across frontend and backend
- **ESBuild**: Fast bundling for production server builds
- **Development Plugins**: Replit-specific plugins for enhanced development experience

### Monitoring & Logging
- **Logging**: Winston for structured application logging
- **Error Handling**: Centralized error handling with proper HTTP status codes
- **Development Tools**: Runtime error overlays and development banners for Replit environment
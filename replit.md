# Overview

This is a smart greywater management system that monitors and optimizes water usage for households. The application tracks greywater from washing machines, monitors water quality through pH sensors, predicts future water usage patterns using AI/ML, and provides intelligent recommendations for water reuse in various applications like toilet flushing, cooling systems, and gardening. The system aims to reduce freshwater consumption, lower utility bills, and promote sustainable water practices through real-time monitoring, AI-powered predictions, and automated alerts.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built using React with TypeScript, leveraging a modern component-based architecture. The application uses Vite as the build tool and development server, providing fast hot module replacement and optimized builds. The UI is constructed with shadcn/ui components built on top of Radix UI primitives, ensuring accessibility and consistency. State management is handled through TanStack Query (React Query) for server state synchronization with built-in caching and background updates. The styling system uses Tailwind CSS with a custom design system that includes CSS variables for theming support.

## Backend Architecture
The server follows a REST API architecture built with Express.js and TypeScript. The application uses an in-memory storage implementation that can be easily replaced with a database layer. The server includes middleware for request logging, error handling, and static file serving. Route handlers are modularized and include comprehensive validation using Zod schemas. The architecture supports both development and production environments with different configurations for Vite integration.

## Data Storage Solutions
The application uses Drizzle ORM configured for PostgreSQL with automatic migrations. The database schema includes tables for sensor readings, water usage tracking, AI predictions, water allocation recommendations, system alerts, and savings calculations. The storage layer is abstracted through an interface pattern, currently implemented with in-memory storage but designed to easily switch to PostgreSQL or other databases. The schema supports comprehensive water management data including pH levels, tank capacity, usage patterns, and optimization metrics.

## Sensor Integration and Simulation
The system includes a sensor simulator that generates realistic water tank and pH sensor data for development and testing. The simulator produces readings every 30 seconds and automatically generates alerts based on configurable thresholds. Real sensor integration is supported through the same interface, allowing seamless transition from simulated to actual hardware data.

## AI/ML Integration
The application integrates with OpenAI's API to provide intelligent water usage predictions and optimization recommendations. The AI system analyzes historical water usage data, current sensor readings, and external factors to predict future water availability and suggest optimal allocation strategies. The ML predictions include confidence scores and are used to generate actionable insights for users.

## CSV Data Processing
The system supports bulk data import through CSV file uploads using Papa Parse for parsing and validation. The CSV processor validates data format, handles type conversions, and provides detailed error reporting for invalid entries. This feature enables users to import historical water usage data for improved AI predictions.

# External Dependencies

## Database Services
- **Neon Database**: PostgreSQL-compatible serverless database for production data storage
- **Drizzle ORM**: Type-safe database operations and schema management with automatic migrations

## AI and Machine Learning
- **OpenAI API**: GPT-5 model integration for water usage predictions, optimization recommendations, and intelligent analysis of usage patterns

## File Processing
- **Papa Parse**: CSV parsing and validation for bulk data imports with error handling and type conversion
- **Multer**: File upload handling middleware for Express.js

## UI and Styling
- **shadcn/ui**: Complete component library built on Radix UI primitives
- **Radix UI**: Headless, accessible UI components for React
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Recharts**: Data visualization library for charts and graphs
- **Lucide React**: Icon library with consistent SVG icons

## Development and Build Tools
- **Vite**: Frontend build tool and development server with hot module replacement
- **Replit Plugins**: Development environment integration including cartographer and dev banner
- **ESBuild**: Fast JavaScript bundler for production builds

## State Management and Data Fetching
- **TanStack Query**: Server state management with caching, background updates, and optimistic updates
- **React Hook Form**: Form state management with validation
- **Hookform Resolvers**: Integration between React Hook Form and validation libraries

## Session and Security
- **Connect PG Simple**: PostgreSQL session store for Express sessions
- **Express Session**: Session management middleware for user authentication

## Date and Time Processing
- **date-fns**: Modern JavaScript date utility library for date formatting and manipulation
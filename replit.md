# AeroHealth - Aircraft Health Monitoring System

## Overview
AeroHealth is a fleet health monitoring dashboard for aircraft management. It provides a Fleet Overview Dashboard showing fleet statistics, aircraft health statuses, and detailed aircraft views with engine health, alerts, and maintenance history.

## Recent Changes
- Feb 22, 2026: Added Fleet Detail page with engine health cards, key metrics, alerts list, and maintenance timeline
- Feb 21, 2026: Initial build with dark theme, slate blue (#4A6FA5) accents, sidebar navigation, stat cards, fleet status table with PostgreSQL persistence

## Project Architecture
- **Frontend**: React + Vite + TailwindCSS + Shadcn UI components
- **Backend**: Express.js API server
- **Database**: PostgreSQL via Drizzle ORM
- **Routing**: wouter (client-side)
- **State Management**: TanStack React Query

## Key Pages
- `/` - Fleet Overview Dashboard (stat cards + fleet status table)
- `/aircraft/:tailNumber` - Aircraft Detail page (engine health, metrics, alerts, maintenance history)

## API Endpoints
- `GET /api/aircraft` - Returns all aircraft records
- `GET /api/fleet/stats` - Returns fleet summary statistics
- `GET /api/aircraft/:tailNumber` - Returns detailed aircraft info including engines, alerts, maintenance history

## Database Tables
- `aircraft` - Aircraft records (tail_number, aircraft_type, flight_hours, last_inspection, next_maintenance, health_status)
- `engine_health` - Engine health data per aircraft (engine_name, health_percent, status)
- `aircraft_alerts` - Alerts per aircraft (title, description, severity, date)
- `maintenance_history` - Maintenance events per aircraft (title, description, date, type)
- `users` - User accounts (unused currently)

## Theme
- Dark mode by default
- Primary accent: #4A6FA5 (slate blue)
- Status colors: green (Operational), amber (Warning), red (Critical)
- Alert severity: red (High), amber (Medium), blue (Low)

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is a pharmaceutical quality monitoring system (Sistema Inteligente para Monitoramento da Qualidade de Insumos e Produtos Farmacêuticos) built with a React frontend and Node.js backend. The system helps monitor chemical analysis data for pharmaceutical products with anomaly detection capabilities.

## Project Structure

```
himitsu/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── services/       # API services
│   │   └── utils/          # Utility functions
│   └── package.json
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── config/         # Database and environment config
│   │   ├── controllers/    # Route handlers
│   │   ├── middleware/     # Custom middleware
│   │   ├── models/         # Database models
│   │   └── routes/         # API routes
│   └── package.json
└── package.json           # Root package.json for scripts
```

## Development Commands

### Root Level (Development)
```bash
# Install all dependencies
npm run install-all

# Start both frontend and backend concurrently
npm run dev

# Build frontend
npm run build
```

### Server Only
```bash
cd server
npm install          # Install dependencies
npm run dev          # Start development server (port 5000)
npm start            # Start production server
npm test             # Run tests
```

### Client Only
```bash
cd client
npm install          # Install dependencies
npm run dev          # Start development server (port 3000)
npm start            # Start development server
npm run build        # Build for production
npm run lint         # Run ESLint
```

## Key Features

### Backend (Node.js/Express)
- **Authentication**: JWT-based authentication with role-based access control
- **Database**: MongoDB with Mongoose ODM
- **API Routes**:
  - `/api/auth` - Authentication endpoints
  - `/api/analysis` - Chemical analysis CRUD operations
- **Security**: Helmet, CORS, input validation with express-validator

### Frontend (React)
- **Routing**: React Router with protected routes
- **UI**: Tailwind CSS for styling
- **State Management**: React Context for auth state
- **API Integration**: Axios with interceptors
- **Features**: Dashboard, Analysis listing, Charts (future)

### Models
- **User**: Authentication and role management
- **ChemicalAnalysis**: Storage of quality control parameters (pH, purity, concentration, etc.)
  - Supports anomaly detection and status tracking

## Environment Configuration

Create `/server/.env` from `/server/.env.example`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/himitsu-pharma
JWT_SECRET=your_jwt_secret_here
NODE_ENV=development
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile (protected)

### Chemical Analysis
- `GET /api/analysis` - List analyses with pagination/filters
- `POST /api/analysis` - Create new analysis (admin/analyst only)
- `GET /api/analysis/:id` - Get specific analysis
- `PUT /api/analysis/:id` - Update analysis (admin/analyst only)
- `POST /api/analysis/:id/detect-anomalies` - Run anomaly detection
- `GET /api/analysis/statistics` - Get dashboard statistics

## User Roles

- **admin**: Full access to all features
- **analyst**: Can create/update analyses and detect anomalies
- **viewer**: Read-only access

## Development Notes

- The frontend proxies API calls to `http://localhost:5000` during development
- MongoDB must be running locally for the backend to work
- Chemical analysis includes parameters for pH, purity, concentration, viscosity, density
- Anomaly detection is based on percentage deviation from standard values

## Testing

Run server tests with:
```bash
cd server
npm test
```

## Building for Production

```bash
# Build frontend
cd client
npm run build

# The built files will be in client/dist/ which can be served by the backend
```
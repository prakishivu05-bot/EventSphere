# EventSphere AI - Backend API Foundation

This is the production-grade Node.js/Express backend foundation for the EventSphere AI platform, structured for scalability, modular endpoints, and Sequelize ORM mapping.

## Setup Instructions

1. **Environment Config**: Create a `.env` file in the root of this folder (or copy `.env.example`):
   ```bash
   cp .env.example .env
   ```

2. **Database Schema Setup**: Ensure a MySQL server is running locally and create a schema matching the database name (default: `event_sphere_db`):
   ```sql
   CREATE DATABASE event_sphere_db;
   ```

3. **Install Packages**: Run standard installer:
   ```bash
   npm install
   ```

4. **Launch Application**:
   * Production mode:
     ```bash
     npm start
     ```
   * Hot-reloaded Development:
     ```bash
     npm run dev
     ```

## API Structure

- `GET  /api/health`: Core API service health status.
- `POST /api/auth/register`: Register new EventSpace organizers.
- `POST /api/auth/login`: Authenticate and sign token.
- `GET  /api/auth/me`: Authenticated profile check (requires Authorization headers).

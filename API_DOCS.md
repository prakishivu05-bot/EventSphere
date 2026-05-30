# EventSphere API Documentation

## Base URL
`/api/v1`

## Authentication
All protected routes require a JWT Bearer token passed in the `Authorization` header.

### `POST /auth/register`
Create a new user account.
- **Body:** `{ "name": "...", "email": "...", "password": "...", "role": "ATTENDEE" }`
- **Response:** `201 Created` with JWT `accessToken`.

### `POST /auth/login`
Authenticate a user.
- **Body:** `{ "email": "...", "password": "..." }`
- **Response:** `200 OK` with JWT `accessToken`.

## Events

### `GET /events`
Retrieve all events. Supports pagination and filters.
- **Query Params:** `?status=PUBLISHED&category=TECH`
- **Response:** `200 OK`

### `POST /events`
Create a new event. (Requires `ORGANIZER` or `ADMIN` role).
- **Body:** `{ "title": "...", "date": "...", "capacity": 200 }`
- **Response:** `201 Created`

## Registrations

### `POST /registrations`
Register for an event.
- **Body:** `{ "eventId": "uuid" }`
- **Response:** `201 Created` with secure `qrCode`.

## Community

### `POST /community/follow`
Follow an organizer.
- **Body:** `{ "organizerId": "uuid" }`
- **Response:** `200 OK`

## AI Engine

### `POST /ai/generate-description`
Generate an event layout/description dynamically.
- **Body:** `{ "title": "...", "category": "..." }`
- **Response:** `200 OK`

# EventSphere Database Schema

## Core Models

### `User`
Stores authentication credentials and basic profile information.
- `id` (UUID, PK)
- `name` (String)
- `email` (String, Unique)
- `password` (String, Hashed)
- `role` (Enum: ADMIN, STUDENT, VOLUNTEER, ORGANIZER, ATTENDEE)
- `is_verified` (Boolean)

### `Event`
Stores event metadata, capacity, and scheduling.
- `id` (UUID, PK)
- `title` (String)
- `date` (Date)
- `capacity` (Integer)
- `available_seats` (Integer)
- `status` (Enum: DRAFT, PUBLISHED, CANCELLED, COMPLETED)
- `organizer_id` (FK -> User.id)

### `Registration`
Links attendees to events, generating ticketing QR codes.
- `id` (UUID, PK)
- `event_id` (FK -> Event.id)
- `attendee_id` (FK -> User.id)
- `status` (Enum: PENDING, CONFIRMED, CANCELLED)
- `qr_code` (Text, Secure JWT Payload)
- *Unique Composite Index:* `(event_id, attendee_id)`

### `Follower`
Maps the social graph between users and organizers.
- `id` (UUID, PK)
- `follower_id` (FK -> User.id)
- `organizer_id` (FK -> User.id)
- *Unique Composite Index:* `(follower_id, organizer_id)`

### `Feedback` (Reviews)
Stores attendee reviews post-event.
- `id` (UUID, PK)
- `event_id` (FK -> Event.id)
- `attendee_id` (FK -> User.id)
- `rating` (Integer 1-5)
- `comment` (Text)

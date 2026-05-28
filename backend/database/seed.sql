-- EventSphere AI - Seed Data (MySQL)
-- Populates the normalized database tables with representative mock data.

USE `event_sphere_db`;

-- Temporarily disable triggers and foreign keys for clean data import
SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE `feedback`;
TRUNCATE TABLE `notifications`;
TRUNCATE TABLE `event_suppliers`;
TRUNCATE TABLE `suppliers`;
TRUNCATE TABLE `volunteers`;
TRUNCATE TABLE `payments`;
TRUNCATE TABLE `certificates`;
TRUNCATE TABLE `attendance`;
TRUNCATE TABLE `registrations`;
TRUNCATE TABLE `events`;
TRUNCATE TABLE `venues`;
TRUNCATE TABLE `users`;

SET FOREIGN_KEY_CHECKS = 1;

-- 1. Seed Users (Passwords are bcrypt hashed versions of 'password123')
INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `created_at`, `updated_at`)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'System Administrator', 'admin@eventsphere.ai', '$2a$10$X877/z29vQxR8c7k2X8wEupkCOEor0VlU1fI78D/P2fR.p7F8gZeu', 'ADMIN', NOW(), NOW()),
  ('22222222-2222-2222-2222-222222222222', 'Sarah Jenkins (Organizer)', 'organizer@eventsphere.ai', '$2a$10$X877/z29vQxR8c7k2X8wEupkCOEor0VlU1fI78D/P2fR.p7F8gZeu', 'ORGANIZER', NOW(), NOW()),
  ('33333333-3333-3333-3333-333333333333', 'John Doe (Attendee)', 'john.doe@gmail.com', '$2a$10$X877/z29vQxR8c7k2X8wEupkCOEor0VlU1fI78D/P2fR.p7F8gZeu', 'ATTENDEE', NOW(), NOW()),
  ('44444444-4444-4444-4444-444444444444', 'Jane Smith (Attendee)', 'jane.smith@yahoo.com', '$2a$10$X877/z29vQxR8c7k2X8wEupkCOEor0VlU1fI78D/P2fR.p7F8gZeu', 'ATTENDEE', NOW(), NOW()),
  ('55555555-5555-5555-5555-555555555555', 'Alex Rivera (Attendee)', 'alex.rivera@outlook.com', '$2a$10$X877/z29vQxR8c7k2X8wEupkCOEor0VlU1fI78D/P2fR.p7F8gZeu', 'ATTENDEE', NOW(), NOW());

-- 2. Seed Venues
INSERT INTO `venues` (`id`, `name`, `address`, `capacity`, `facilities`, `created_at`, `updated_at`)
VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'Tech Innovators Hub', '404 Innovation Way, Silicon Valley, CA 94025', 100, 'Fiber Optic Wi-Fi, 4K Projector, Smart Stage Lighting, Wireless Mics, Catering Kitchenette', NOW(), NOW()),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'Grand Plaza Exhibition Center', '888 Main Boulevard, New York, NY 10001', 500, 'Exhibition Pavilions, State-of-the-Art AV Room, Wheelchair Access, VIP Lounges, High Capacity Parking', NOW(), NOW());

-- 3. Seed Events
-- AI Frontiers starts with 100 capacity and 98 available seats (as 2 tickets are seeded as confirmed)
INSERT INTO `events` (`id`, `title`, `description`, `date`, `venue_id`, `organizer_id`, `capacity`, `available_seats`, `ticket_price`, `total_revenue`, `status`, `created_at`, `updated_at`)
VALUES
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'AI Frontiers Summit 2026', 'The premier gathering of global AI researchers, developers, and industry experts discussing Agentic Workflows, LLMs, and Neuromorphic computing.', '2026-10-15 09:00:00', 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222', 100, 98, 49.99, 99.98, 'PUBLISHED', NOW(), NOW()),
  ('ffffffff-ffff-ffff-ffff-ffffffffffff', 'Global UI/UX Design Carnival', 'A immersive multi-day festival showcasing interactive design frameworks, animations, and future web aesthetics.', '2026-12-01 10:00:00', 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 500, 499, 99.99, 99.99, 'PUBLISHED', NOW(), NOW());

-- 4. Seed Registrations
INSERT INTO `registrations` (`id`, `event_id`, `attendee_id`, `registration_date`, `status`, `created_at`, `updated_at`)
VALUES
  ('r1111111-1111-1111-1111-111111111111', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '33333333-3333-3333-3333-333333333333', NOW(), 'CONFIRMED', NOW(), NOW()),
  ('r2222222-2222-2222-2222-222222222222', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '44444444-4444-4444-4444-444444444444', NOW(), 'CONFIRMED', NOW(), NOW()),
  ('r3333333-3333-3333-3333-333333333333', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '55555555-5555-5555-5555-555555555555', NOW(), 'PENDING', NOW(), NOW()),
  ('r4444444-4444-4444-4444-444444444444', 'ffffffff-ffff-ffff-ffff-ffffffffffff', '33333333-3333-3333-3333-333333333333', NOW(), 'CONFIRMED', NOW(), NOW());

-- 5. Seed Attendance
INSERT INTO `attendance` (`id`, `registration_id`, `check_in_time`, `status`, `created_at`, `updated_at`)
VALUES
  ('a1111111-1111-1111-1111-111111111111', 'r1111111-1111-1111-1111-111111111111', '2026-10-15 08:45:00', 'PRESENT', NOW(), NOW()),
  ('a2222222-2222-2222-2222-222222222222', 'r2222222-2222-2222-2222-222222222222', NULL, 'ABSENT', NOW(), NOW());

-- 6. Seed Certificates (Since John Doe was marked present, we seed his certificate. The trigger would also do this but this ensures it is populated explicitly)
INSERT INTO `certificates` (`id`, `registration_id`, `certificate_url`, `issued_at`, `created_at`, `updated_at`)
VALUES
  ('c1111111-1111-1111-1111-111111111111', 'r1111111-1111-1111-1111-111111111111', 'https://eventsphere.ai/certificates/r1111111-1111-1111-1111-111111111111', NOW(), NOW(), NOW());

-- 7. Seed Payments
INSERT INTO `payments` (`id`, `registration_id`, `amount`, `payment_date`, `payment_method`, `status`, `transaction_id`, `created_at`, `updated_at`)
VALUES
  ('p1111111-1111-1111-1111-111111111111', 'r1111111-1111-1111-1111-111111111111', 49.99, NOW(), 'CREDIT_CARD', 'COMPLETED', 'txn_ai_summit_john_doe_993', NOW(), NOW()),
  ('p2222222-2222-2222-2222-222222222222', 'r2222222-2222-2222-2222-222222222222', 49.99, NOW(), 'PAYPAL', 'COMPLETED', 'txn_ai_summit_jane_smith_847', NOW(), NOW()),
  ('p3333333-3333-3333-3333-333333333333', 'r4444444-4444-4444-4444-444444444444', 99.99, NOW(), 'STRIPE', 'COMPLETED', 'txn_design_carnival_john_doe_109', NOW(), NOW());

-- 8. Seed Volunteers
INSERT INTO `volunteers` (`id`, `user_id`, `event_id`, `role_assigned`, `status`, `created_at`, `updated_at`)
VALUES
  ('v1111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 'Tech Desk Operations & Registrations Coordinator', 'APPROVED', NOW(), NOW());

-- 9. Seed Suppliers
INSERT INTO `suppliers` (`id`, `name`, `contact_person`, `email`, `phone`, `service_type`, `created_at`, `updated_at`)
VALUES
  ('s1111111-1111-1111-1111-111111111111', 'Sillicon Valley Audio Visuals', 'Robert Downey', 'robert@svav.com', '+1-555-019-2831', 'Audio & Video Projection', NOW(), NOW()),
  ('s2222222-2222-2222-2222-222222222222', 'Gourmet Express Catering', 'Diana Prince', 'orders@gourmetexpress.com', '+1-555-044-8842', 'Catering & Beverages Services', NOW(), NOW());

-- 10. Seed Event Suppliers (Junction mapping)
INSERT INTO `event_suppliers` (`event_id`, `supplier_id`, `created_at`, `updated_at`)
VALUES
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 's1111111-1111-1111-1111-111111111111', NOW(), NOW()),
  ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', 's2222222-2222-2222-2222-222222222222', NOW(), NOW());

-- 11. Seed Notifications
INSERT INTO `notifications` (`id`, `user_id`, `title`, `message`, `type`, `is_read`, `created_at`, `updated_at`)
VALUES
  ('n1111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'New Volunteer Applied', 'Alex Rivera has applied to volunteer for AI Frontiers Summit 2026.', 'VOLUNTEER', FALSE, NOW(), NOW()),
  ('n2222222-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333', 'Ticket Confirmed!', 'Your ticket registration for AI Frontiers Summit 2026 is fully confirmed.', 'REGISTRATION', FALSE, NOW(), NOW());

-- 12. Seed Feedback
INSERT INTO `feedback` (`id`, `event_id`, `attendee_id`, `rating`, `comments`, `created_at`, `updated_at`)
VALUES
  ('f1111111-1111-1111-1111-111111111111', 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '33333333-3333-3333-3333-333333333333', 5, 'Absolutely spectacular event! The AI Agents panel was incredibly insightful and the venue was top-tier.', NOW(), NOW());

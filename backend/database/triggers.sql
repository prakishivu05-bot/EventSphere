-- EventSphere AI - Database Triggers (MySQL)
-- Automates certificate generation, seat count decrementing/incrementing, and payment revenue syncing.

USE `event_sphere_db`;

-- Drop existing triggers to avoid creation conflicts
DROP TRIGGER IF EXISTS `trg_attendance_insert_certificate`;
DROP TRIGGER IF EXISTS `trg_attendance_update_certificate`;
DROP TRIGGER IF EXISTS `trg_registration_insert_seat_decrement`;
DROP TRIGGER IF EXISTS `trg_registration_update_seat_decrement`;
DROP TRIGGER IF EXISTS `trg_payment_insert_revenue`;
DROP TRIGGER IF EXISTS `trg_payment_update_revenue`;

DELIMITER //

-- ========================================================
-- 1. AUTO CERTIFICATE GENERATION TRIGGERS
-- ========================================================

-- Trigger for inserting attendance directly as PRESENT
CREATE TRIGGER `trg_attendance_insert_certificate`
AFTER INSERT ON `attendance`
FOR EACH ROW
BEGIN
    IF NEW.`status` = 'PRESENT' THEN
        -- Check if certificate already exists to avoid unique constraint violations
        IF NOT EXISTS (SELECT 1 FROM `certificates` WHERE `registration_id` = NEW.`registration_id`) THEN
            INSERT INTO `certificates` (`id`, `registration_id`, `certificate_url`, `issued_at`, `created_at`, `updated_at`)
            VALUES (
                UUID(),
                NEW.`registration_id`,
                CONCAT('https://eventsphere.ai/certificates/', NEW.`registration_id`),
                NOW(),
                NOW(),
                NOW()
            );
        END IF;
    END IF;
END //

-- Trigger for updating attendance to PRESENT
CREATE TRIGGER `trg_attendance_update_certificate`
AFTER UPDATE ON `attendance`
FOR EACH ROW
BEGIN
    IF NEW.`status` = 'PRESENT' AND OLD.`status` != 'PRESENT' THEN
        IF NOT EXISTS (SELECT 1 FROM `certificates` WHERE `registration_id` = NEW.`registration_id`) THEN
            INSERT INTO `certificates` (`id`, `registration_id`, `certificate_url`, `issued_at`, `created_at`, `updated_at`)
            VALUES (
                UUID(),
                NEW.`registration_id`,
                CONCAT('https://eventsphere.ai/certificates/', NEW.`registration_id`),
                NOW(),
                NOW(),
                NOW()
            );
        END IF;
    END IF;
END //


-- ========================================================
-- 2. AUTO SEAT DECREMENT / INCREMENT TRIGGERS
-- ========================================================

-- Decrement seats on new confirmed registration
CREATE TRIGGER `trg_registration_insert_seat_decrement`
AFTER INSERT ON `registrations`
FOR EACH ROW
BEGIN
    IF NEW.`status` = 'CONFIRMED' THEN
        UPDATE `events`
        SET `available_seats` = GREATEST(`available_seats` - 1, 0)
        WHERE `id` = NEW.`event_id`;
    END IF;
END //

-- Adjust seats on registration updates (PENDING <-> CONFIRMED <-> CANCELLED)
CREATE TRIGGER `trg_registration_update_seat_decrement`
AFTER UPDATE ON `registrations`
FOR EACH ROW
BEGIN
    -- Switched to CONFIRMED: Decrement seats
    IF NEW.`status` = 'CONFIRMED' AND OLD.`status` != 'CONFIRMED' THEN
        UPDATE `events`
        SET `available_seats` = GREATEST(`available_seats` - 1, 0)
        WHERE `id` = NEW.`event_id`;
        
    -- Switched from CONFIRMED: Increment seats
    ELSEIF NEW.`status` != 'CONFIRMED' AND OLD.`status` = 'CONFIRMED' THEN
        UPDATE `events`
        SET `available_seats` = LEAST(`available_seats` + 1, `capacity`)
        WHERE `id` = NEW.`event_id`;
    END IF;
END //


-- ========================================================
-- 3. REVENUE SYNCHRONIZATION & PAYMENT AUTO-CONFIRM TRIGGERS
-- ========================================================

-- Sync revenue & auto-confirm registration on insert of COMPLETED payment
CREATE TRIGGER `trg_payment_insert_revenue`
AFTER INSERT ON `payments`
FOR EACH ROW
BEGIN
    DECLARE v_event_id CHAR(36);
    
    IF NEW.`status` = 'COMPLETED' THEN
        -- Find corresponding event ID
        SELECT `event_id` INTO v_event_id 
        FROM `registrations` 
        WHERE `id` = NEW.`registration_id`;
        
        IF v_event_id IS NOT NULL THEN
            -- Add to event's accumulated revenue
            UPDATE `events`
            SET `total_revenue` = `total_revenue` + NEW.`amount`
            WHERE `id` = v_event_id;
        END IF;
        
        -- Cascade state change to confirm registration automatically
        UPDATE `registrations`
        SET `status` = 'CONFIRMED'
        WHERE `id` = NEW.`registration_id`;
    END IF;
END //

-- Adjust revenue and confirm/cancel registration on payment status updates
CREATE TRIGGER `trg_payment_update_revenue`
AFTER UPDATE ON `payments`
FOR EACH ROW
BEGIN
    DECLARE v_event_id CHAR(36);
    
    SELECT `event_id` INTO v_event_id 
    FROM `registrations` 
    WHERE `id` = NEW.`registration_id`;
    
    IF v_event_id IS NOT NULL THEN
        -- Case 1: Payment completed
        IF NEW.`status` = 'COMPLETED' AND OLD.`status` != 'COMPLETED' THEN
            UPDATE `events`
            SET `total_revenue` = `total_revenue` + NEW.`amount`
            WHERE `id` = v_event_id;
            
            UPDATE `registrations`
            SET `status` = 'CONFIRMED'
            WHERE `id` = NEW.`registration_id`;
            
        -- Case 2: Payment refunded/failed after being completed
        ELSEIF NEW.`status` != 'COMPLETED' AND OLD.`status` = 'COMPLETED' THEN
            UPDATE `events`
            SET `total_revenue` = GREATEST(`total_revenue` - OLD.`amount`, 0.00)
            WHERE `id` = v_event_id;
            
            UPDATE `registrations`
            SET `status` = 'CANCELLED'
            WHERE `id` = NEW.`registration_id`;
        END IF;
    END IF;
END //

DELIMITER ;

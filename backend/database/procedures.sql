-- EventSphere AI - Stored Procedures (MySQL)
-- High performance database procedures for event operations and analytics dashboard metrics.

USE `event_sphere_db`;

DROP PROCEDURE IF EXISTS `GetParticipantCount`;
DROP PROCEDURE IF EXISTS `GetRevenueSummary`;
DROP PROCEDURE IF EXISTS `GetAttendanceAnalytics`;

DELIMITER //

-- ========================================================
-- 1. GetParticipantCount
-- Calculates total confirmed registrations for a specific event.
-- Supports both OUT parameter and direct result set output.
-- ========================================================
CREATE PROCEDURE `GetParticipantCount`(
    IN `p_event_id` CHAR(36),
    OUT `p_total` INT
)
BEGIN
    SELECT COUNT(*) INTO `p_total`
    FROM `registrations`
    WHERE `event_id` = `p_event_id` 
      AND `status` = 'CONFIRMED';
      
    -- Direct result set fallback
    SELECT `p_total` AS `total_participants`;
END //

-- ========================================================
-- 2. GetRevenueSummary
-- Aggregates total payment revenue collected for a specific event.
-- Supports both OUT parameter and direct result set output.
-- ========================================================
CREATE PROCEDURE `GetRevenueSummary`(
    IN `p_event_id` CHAR(36),
    OUT `p_total_revenue` DECIMAL(12,2)
)
BEGIN
    SELECT COALESCE(SUM(p.`amount`), 0.00) INTO `p_total_revenue`
    FROM `payments` p
    INNER JOIN `registrations` r ON p.`registration_id` = r.`id`
    WHERE r.`event_id` = `p_event_id`
      AND p.`status` = 'COMPLETED';
      
    -- Direct result set fallback
    SELECT `p_total_revenue` AS `total_revenue`;
END //

-- ========================================================
-- 3. GetAttendanceAnalytics
-- Returns a detailed breakdown of attendance status and completion rates for an event.
-- ========================================================
CREATE PROCEDURE `GetAttendanceAnalytics`(
    IN `p_event_id` CHAR(36)
)
BEGIN
    DECLARE v_total_confirmed INT DEFAULT 0;
    
    -- Store total confirmed registrations for calculations
    SELECT COUNT(*) INTO v_total_confirmed
    FROM `registrations`
    WHERE `event_id` = `p_event_id` 
      AND `status` = 'CONFIRMED';
      
    -- Return detailed metrics
    SELECT 
        v_total_confirmed AS `total_confirmed_registrations`,
        COUNT(CASE WHEN a.`status` = 'PRESENT' THEN 1 END) AS `total_present`,
        COUNT(CASE WHEN a.`status` = 'ABSENT' OR a.`id` IS NULL THEN 1 END) AS `total_absent`,
        ROUND(
            IF(v_total_confirmed > 0, 
                (COUNT(CASE WHEN a.`status` = 'PRESENT' THEN 1 END) / v_total_confirmed) * 100, 
                0.00
            ), 
            2
        ) AS `attendance_percentage`
    FROM `registrations` r
    LEFT JOIN `attendance` a ON r.`id` = a.`registration_id`
    WHERE r.`event_id` = `p_event_id`
      AND r.`status` = 'CONFIRMED';
END //

DELIMITER ;

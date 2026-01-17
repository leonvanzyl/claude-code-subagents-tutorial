/**
 * Input Sanitization Utilities
 *
 * This module provides security-focused input sanitization functions
 * to prevent XSS attacks and ensure data integrity across the application.
 *
 * SECURITY NOTE: These are basic sanitization functions. For production
 * applications handling untrusted user input, consider using a dedicated
 * library like DOMPurify for comprehensive XSS prevention.
 */

// Maximum allowed lengths for input fields
export const MAX_TITLE_LENGTH = 200;
export const MAX_DESCRIPTION_LENGTH = 2000;

/**
 * Sanitize and validate string input to prevent XSS and injection attacks.
 *
 * This function:
 * 1. Trims leading and trailing whitespace
 * 2. Validates length constraints
 * 3. Escapes HTML special characters to prevent XSS
 *
 * @param input - The string to sanitize
 * @param maxLength - Maximum allowed length
 * @returns Sanitized string or null if input is empty
 * @throws Error if input exceeds maximum length
 */
export function sanitizeString(
  input: string | undefined | null,
  maxLength: number
): string | null {
  if (!input) return null;

  // Trim whitespace
  const trimmed = input.trim();

  // Validate length
  if (trimmed.length === 0) return null;
  if (trimmed.length > maxLength) {
    throw new Error(`Input exceeds maximum length of ${maxLength} characters`);
  }

  // Basic XSS prevention: escape HTML special characters
  // This converts potentially dangerous characters into their HTML entity equivalents
  const sanitized = trimmed
    .replace(/&/g, '&amp;')   // Must be first to avoid double-escaping
    .replace(/</g, '&lt;')    // Prevent opening tags
    .replace(/>/g, '&gt;')    // Prevent closing tags
    .replace(/"/g, '&quot;')  // Prevent attribute injection
    .replace(/'/g, '&#x27;')  // Prevent attribute injection
    .replace(/\//g, '&#x2F;'); // Prevent protocol/path injection

  return sanitized;
}

/**
 * Sanitize todo title input.
 *
 * Ensures title is not empty and meets length requirements.
 *
 * @param title - The title to sanitize
 * @returns Sanitized title string
 * @throws Error if title is empty or too long
 */
export function sanitizeTitle(title: string): string {
  const sanitized = sanitizeString(title, MAX_TITLE_LENGTH);
  if (!sanitized) {
    throw new Error('Title cannot be empty');
  }
  return sanitized;
}

/**
 * Sanitize todo description input.
 *
 * Allows empty descriptions (returns null) but validates non-empty ones.
 *
 * @param description - The description to sanitize
 * @returns Sanitized description string or null if empty
 * @throws Error if description is too long
 */
export function sanitizeDescription(
  description: string | undefined | null
): string | null {
  if (!description) return null;
  return sanitizeString(description, MAX_DESCRIPTION_LENGTH);
}

/**
 * Validate and sanitize a user ID.
 *
 * Ensures the user ID is a valid format and not tampered with.
 *
 * @param userId - The user ID to validate
 * @returns The validated user ID
 * @throws Error if user ID is invalid
 */
export function sanitizeUserId(userId: string | undefined | null): string {
  if (!userId || typeof userId !== 'string') {
    throw new Error('Invalid user ID');
  }

  const trimmed = userId.trim();

  if (trimmed.length === 0) {
    throw new Error('User ID cannot be empty');
  }

  // Validate UUID format (most auth systems use UUIDs)
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidRegex.test(trimmed)) {
    throw new Error('Invalid user ID format');
  }

  return trimmed;
}

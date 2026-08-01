/**
 * Stałe domenowe. Wartości muszą pozostać zgodne z ograniczeniami `CHECK`
 * w migracjach — przy zmianie po jednej stronie zmień też drugą.
 */

/** Typy zdarzeń zdrowotnych. Zgodne z `health_events.type`. */
export const HEALTH_EVENT_TYPES = [
  'vaccination',
  'medication',
  'vet_visit',
  'deworming',
  'parasite_protection',
  'symptom',
  'diagnosis',
  'treatment',
  'surgery',
  'weight',
  'grooming',
  'note',
  'other',
] as const;

export type HealthEventType = (typeof HEALTH_EVENT_TYPES)[number];

/** Role członkostwa w psie. Zgodne z `dog_members.role`. */
export const DOG_ROLES = ['owner', 'caregiver', 'viewer'] as const;
export type DogRole = (typeof DOG_ROLES)[number];

/** Role uprawnione do zapisu. W MVP użytkownik zawsze ma rolę `owner`. */
export const WRITE_ROLES: readonly DogRole[] = ['owner', 'caregiver'];

export const DOG_SEXES = ['male', 'female', 'unknown'] as const;
export type DogSex = (typeof DOG_SEXES)[number];

export const ALLERGY_SEVERITIES = ['mild', 'moderate', 'severe'] as const;
export type AllergySeverity = (typeof ALLERGY_SEVERITIES)[number];

export const CONDITION_STATUSES = ['active', 'monitored', 'in_remission', 'resolved'] as const;
export type ConditionStatus = (typeof CONDITION_STATUSES)[number];

export const REMINDER_STATUSES = ['pending', 'done', 'dismissed'] as const;
export type ReminderStatus = (typeof REMINDER_STATUSES)[number];

export const DOCUMENT_CATEGORIES = [
  'vaccination_card',
  'test_result',
  'prescription',
  'invoice',
  'photo',
  'other',
] as const;
export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

export const SUBSCRIPTION_TIERS = ['free', 'premium'] as const;
export type SubscriptionTier = (typeof SUBSCRIPTION_TIERS)[number];

/** Pliki — wartości zduplikowane w konfiguracji bucketu `dog-files`. */
export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_FILE_SIZE_MB = 10;

export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const;
export type AllowedMimeType = (typeof ALLOWED_MIME_TYPES)[number];

/** Nazwa prywatnego bucketu. Ścieżka pliku: `{dog_id}/{uuid}.{ext}`. */
export const STORAGE_BUCKET = 'dog-files';

/** Ważność podpisanego odnośnika do pliku, w sekundach. */
export const SIGNED_URL_TTL_SECONDS = 300;

/** Waga — zgodne z `CHECK` na `health_events.weight_value`. */
export const MIN_WEIGHT_KG = 0.1;
export const MAX_WEIGHT_KG = 199.9;

/** Przypomnienia. */
export const DEFAULT_LEAD_DAYS = 7;
export const MAX_LEAD_DAYS = 90;
export const DEFAULT_REMINDER_TIME = '09:00';

/**
 * Maksymalna liczba powiadomień zaplanowanych naraz w systemie.
 * iOS przechowuje najwyżej 64 oczekujące i po przekroczeniu gubi je bez ostrzeżenia,
 * więc zostawiamy wyraźny zapas. Patrz docs/adr/0003.
 */
export const MAX_SCHEDULED_NOTIFICATIONS = 30;

/** Walidacja formularzy. */
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_NAME_LENGTH = 60;
export const MAX_TEXT_LENGTH = 120;

/** Waluta domyślna. Kolumna `currency` istnieje od początku (decyzja D-07). */
export const DEFAULT_CURRENCY = 'PLN';

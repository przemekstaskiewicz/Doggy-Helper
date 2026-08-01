/**
 * Typy domenowe używane w warstwie interfejsu.
 *
 * Kształt wierszy z bazy opisuje generowany `database.ts`. Ten plik zawiera typy
 * pomocnicze, których w bazie nie ma — i te, które istnieją jeszcze zanim powstanie
 * pierwsza migracja.
 */
import type { IsoDate } from '@/utils/date';

export type {
  AllergySeverity,
  ConditionStatus,
  DocumentCategory,
  DogRole,
  DogSex,
  HealthEventType,
  ReminderStatus,
  SubscriptionTier,
} from '@/constants/config';

export type { IsoDate };

/** Znacznik czasu z bazy (`timestamptz`) w postaci ISO 8601. */
export type IsoTimestamp = string;

/** Identyfikator rekordu. */
export type Uuid = string;

/** Filtr osi czasu zdrowia — część klucza zapytania `['health', dogId, filter]`. */
export type HealthTimelineFilter = {
  type?: string;
  from?: IsoDate;
  to?: IsoDate;
};

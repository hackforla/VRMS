/**
 * Pure-data operations on recurring events.
 *
 * These functions encapsulate the filtering, building, and duplicate-detection
 * logic that the `createRecurringEvents` worker used to inline. They contain
 * no HTTP, no DB, no I/O — only deterministic transformations over plain
 * event objects so they can be unit-tested in isolation.
 *
 * All timezone-correct comparisons delegate to `./eventTime.ts`.
 *
 * Related: GitHub issue #1872.
 */

import {
  getEventDayLA,
  getTodayDayLA,
  generateEventFromRecurring,
  checkIfSameDayLA,
} from './eventTime.ts';

export interface RecurringEvent {
  /** MongoDB ObjectId (used to link created events back) */
  _id?: string;
  /** Stored UTC timestamp for the recurring event */
  date: string | Date;
  /** Event duration in hours */
  hours: number;
  name?: string;
  hacknight?: string;
  eventType?: string;
  /** Human-readable description */
  eventDescription?: string;
  project?: unknown;
  /** Start time (may differ from date) */
  startTime?: string | Date;
  endTime?: string | Date;
  location?: { city?: string; state?: string; country?: string };
}

/** Shape POSTed to /api/events/ when creating a new occurrence. */
export interface NewEventPayload {
  name?: string;
  hacknight?: string;
  eventType?: string;
  description?: string;
  project?: unknown;
  date?: Date | '' | string;
  startTime?: Date | '' | string;
  endTime?: Date | '' | string;
  hours?: number;
  location?: { city: string; state: string; country: string };
  recurringEventLink: { recurringEventId?: string };
}

/** An already-created event, as far as duplicate detection reads it. */
export interface ExistingEvent {
  name?: string;
  date: string | Date;
  recurringEventLink?: { recurringEventId?: string };
}

/**
 * Filter a list of recurring events down to the ones whose day-of-week
 * (in America/Los_Angeles) matches `todayDate`'s day-of-week (also in LA).
 *
 * @param todayDate - JS Date representing "now"
 * @returns Subset whose day-of-week matches today
 */
export async function filterTodaysRecurringEvents<T extends Pick<RecurringEvent, 'date'>>(
  recurringEvents: T[],
  todayDate: Date,
): Promise<T[]> {
  if (!Array.isArray(recurringEvents) || recurringEvents.length === 0) {
    return [];
  }
  const todayDay = getTodayDayLA(todayDate);
  return recurringEvents.filter((event) => getEventDayLA(event) === todayDay);
}

/**
 * Build the event payload that should be POSTed to `/api/events/` from a
 * recurring-event template and today's date.
 *
 * The returned shape mirrors what `createRecurringEvents.filterAndCreateEvents`
 * historically constructed before delegating to `createEvent()`:
 * `{ name, hacknight, eventType, description, project, date, startTime, endTime, hours, location? }`.
 *
 * @param filteredEvent - Recurring event template
 * @param todayDate - JS Date representing "now"
 */
export async function buildNewEvent(
  filteredEvent: RecurringEvent,
  todayDate: Date,
): Promise<NewEventPayload> {
  const { newEventDate, newEndTime } = generateEventFromRecurring(
    filteredEvent,
    todayDate,
  );

  const eventToCreate: NewEventPayload = {
    name: filteredEvent.name && filteredEvent.name,
    hacknight: filteredEvent.hacknight && filteredEvent.hacknight,
    eventType: filteredEvent.eventType && filteredEvent.eventType,
    description:
      filteredEvent.eventDescription && filteredEvent.eventDescription,
    project: filteredEvent.project && filteredEvent.project,
    date: filteredEvent.date && newEventDate,
    startTime: filteredEvent.startTime && newEventDate,
    endTime: filteredEvent.endTime && newEndTime,
    hours: filteredEvent.hours && filteredEvent.hours,
    recurringEventLink: {
      recurringEventId: filteredEvent._id?.toString(),
    },
  };

  if (
    filteredEvent &&
    Object.prototype.hasOwnProperty.call(filteredEvent, 'location')
  ) {
    const loc = filteredEvent.location || {};
    eventToCreate.location = {
      city: loc.city ? loc.city : 'REMOTE',
      state: loc.state ? loc.state : 'REMOTE',
      country: loc.country ? loc.country : 'REMOTE',
    };
  }

  return eventToCreate;
}

/**
 * Determine whether an occurrence of `recurringEvent` already exists on
 * `todayDate` (LA calendar day) in the supplied `existingEvents` list.
 *
 * Matching strategy (in priority order):
 *   1. `recurringEventLink.recurringEventId` match — survives event renames.
 *   2. Name + same LA calendar day — fallback for events created before the
 *      `recurringEventLink` field was introduced.
 *
 */
export function isEventDuplicate(
  recurringEvent: Pick<RecurringEvent, '_id' | 'name'>,
  existingEvents: Array<ExistingEvent | null | undefined>,
  todayDate: Date,
): boolean {
  if (!Array.isArray(existingEvents) || existingEvents.length === 0) {
    return false;
  }
  const recurringId = recurringEvent._id?.toString();
  return existingEvents.some((event) => {
    if (!event) return false;
    if (recurringId && event.recurringEventLink?.recurringEventId) {
      return (
        event.recurringEventLink.recurringEventId === recurringId &&
        checkIfSameDayLA(event.date, todayDate)
      );
    }
    return event.name === recurringEvent.name && checkIfSameDayLA(event.date, todayDate);
  });
}

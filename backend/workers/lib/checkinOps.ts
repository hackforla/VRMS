/**
 * Pure-data operations on the checkin pipeline.
 *
 * Encapsulates the filter used by the `openCheckins` worker so it can be
 * unit-tested without HTTP or DB. The factory continues to own fetching
 * and PATCHing.
 *
 * Related: GitHub issue #1872.
 */

import { isInOpenWindow } from './eventTime.ts';

/** Minimum event shape required by the check-in pipeline. */
export interface CheckInEvent {
  date: string | Date;
  checkInReady: boolean;
}

/**
 * Filter a list of events down to those whose checkin window is open right now.
 *
 * "Open" means:
 *   - the event's `checkInReady` flag is still `false` (not yet opened), AND
 *   - `isInOpenWindow(event.date, currentTime)` returns true (event starts
 *     within the next 30 minutes).
 *
 * @param events - Event documents
 * @param currentTime - JS Date representing "now"
 * @returns Subset of `events` that should be opened
 */
export async function filterEventsInOpenWindow<T extends CheckInEvent>(
  events: T[],
  currentTime: Date,
): Promise<T[]> {
  if (!Array.isArray(events) || events.length === 0) {
    return [];
  }
  return events.filter(
    (event) =>
      event &&
      event.checkInReady === false &&
      isInOpenWindow(event.date, currentTime),
  );
}

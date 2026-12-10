/**
 * Input shape for generateEventData. `startTime` and `hours` are required;
 * all other fields are passed through to the output unchanged.
 */
export interface RecurringEventObj {
  /** Event start time; used to extract local h/m/s */
  startTime: string | Date;
  /** Duration in hours; used to compute endTime */
  hours: number;
  name?: string;
  hacknight?: string;
  eventType?: string;
  eventDescription?: string;
  project?: unknown;
  date?: string | Date;
  endTime?: string | Date;
  location?: { city?: string; state?: string; country?: string };
}

/**
 * Output of generateEventData: the passed-through fields with `date`,
 * `startTime` and `endTime` replaced by computed JS Dates. A falsy input
 * (for example an empty string) is passed through as is, so the date fields
 * can also be ''.
 */
export interface EventDataResult {
  name?: string;
  hacknight?: string;
  eventType?: string;
  description?: string;
  project?: unknown;
  date?: Date | '';
  startTime?: Date | '';
  endTime?: Date | '';
  hours?: number;
  location?: { city: string; state: string; country: string };
}

/**
 * Build a new event document from a recurring event template and a reference date.
 *
 * Extracts the local time components (h/m/s/ms) from `eventObj.startTime` and
 * applies them to `TODAY_DATE` to produce the new `date` and `startTime`.
 * `endTime` is computed by adding `eventObj.hours` to the start hour.
 *
 * NOTE: This uses local (system) time arithmetic, not timezone-aware Temporal.
 * For DST-correct handling prefer `generateEventFromRecurring` in eventTime.ts.
 *
 * @param eventObj - Recurring event template
 * @param [TODAY_DATE=new Date()] - Reference date for the new occurrence
 */
function generateEventData(
  eventObj: RecurringEventObj,
  TODAY_DATE: Date = new Date(),
): EventDataResult {
  const eventDate = new Date(eventObj.startTime);
  const hours = eventDate.getHours();
  const minutes = eventDate.getMinutes();
  const seconds = eventDate.getSeconds();
  const milliseconds = eventDate.getMilliseconds();

  const yearToday = TODAY_DATE.getFullYear();
  const monthToday = TODAY_DATE.getMonth();
  const dateToday = TODAY_DATE.getDate();

  const newEventDate = new Date(
    yearToday,
    monthToday,
    dateToday,
    hours,
    minutes,
    seconds,
    milliseconds,
  );

  const newEndTime = new Date(
    yearToday,
    monthToday,
    dateToday,
    hours + eventObj.hours,
    minutes,
    seconds,
    milliseconds,
  );

  const eventToCreate: EventDataResult = {
    name: eventObj.name && eventObj.name,
    hacknight: eventObj.hacknight && eventObj.hacknight,
    eventType: eventObj.eventType && eventObj.eventType,
    description: eventObj.eventDescription && eventObj.eventDescription,
    project: eventObj.project && eventObj.project,
    date: eventObj.date && newEventDate,
    startTime: eventObj.startTime && newEventDate,
    endTime: eventObj.endTime && newEndTime,
    hours: eventObj.hours && eventObj.hours,
  };

  if (Object.hasOwn(eventObj, 'location')) {
    const location = eventObj.location as NonNullable<RecurringEventObj['location']>;
    eventToCreate.location = {
      city: location.city ? location.city : 'REMOTE',
      state: location.state ? location.state : 'REMOTE',
      country: location.country ? location.country : 'REMOTE',
    };
  }

  return eventToCreate;
}

export { generateEventData };

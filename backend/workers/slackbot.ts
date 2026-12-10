import type { EventPayload, FetchFn } from './types.ts';

/** GET /api/events populates `project`, so the slackbot reads its name. */
type PopulatedEvent = Omit<EventPayload, 'project' | 'date'> & {
  project: { name: string };
  date: string;
};

export default (fetch: FetchFn) => {

  console.log('Hello from SlackBot');
  const token = process.env.SLACK_TOKEN;

  // app.js asserts CUSTOM_REQUEST_HEADER is set before the workers are created.
  const headerToSend = process.env.CUSTOM_REQUEST_HEADER as string;

  let EVENTS: PopulatedEvent[] | undefined;

  const fetchEvents = async () => {
    try {
      const { checkIfSameDayLA } = await import('./lib/eventTime.ts');

      const res = await fetch(`http://localhost:${process.env.BACKEND_PORT}/api/events`, {
        headers: {
          'x-customrequired-header': headerToSend,
        },
      });
      const resJson = (await res.json()) as PopulatedEvent[];

      const today = new Date();

      const todaysEvents = resJson.filter((event) => checkIfSameDayLA(event.date, today));

      EVENTS = todaysEvents.filter((event) => {
        const now = new Date();

        // 10 Minutes til event startTime
        // If event.date -
        return event.date;
      });

      console.log(EVENTS);
    } catch (error) {
      console.log(error);
    }

    const BASE_URL = 'https://slack.com/api/chat.postMessage';
    const channel = 'C013H2HN0VC';

    if (EVENTS && EVENTS.length > 0) {
      EVENTS.forEach(async (event) => {
        const team = event.project.name;
        const linkNew = 'http://localhost:3000/checkIn/newUser?eventId=' + event._id;
        const linkReturning = 'http://localhost:3000/checkIn/returningUser?eventId=' + event._id;
        const messageToSend = `&text=Hey ${team} team! Here are the links to check-in for your meeting tonight: \n\nNew User: ${linkNew} \nReturning User: ${linkReturning} \n\nHave fun tonight!`;

        const urlToSend = `${BASE_URL}?token=${token}&channel=${channel}${messageToSend}&unfurl_media=false&username=VRMS Bot`;

        if (team.length > 0) {
          console.log('Send slack message');
        } else {
          console.log("Didn't do anything with " + (event && event));
        }
      });
    }
  };

  async function sendSlackMessage(url: string) {
    console.log('Sending...');

    await fetch(url, {
      method: 'post',
    })
      .then((res) => {
        const response = res.json();
        return response;
      })
      .then((res) => {
        console.log(res);
      })
      .catch((err) => {
        console.log(err);
      });

    console.log('Done sending');
  }

  setTimeout(async () => {}, 5000);
};

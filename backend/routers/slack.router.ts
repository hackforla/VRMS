import express from 'express';
import type { Request, Response } from 'express';

const router = express.Router();
import { App } from '@slack/bolt';
import cron from 'node-cron';
import { Event } from '../models/event.model.ts';
import { Project } from '../models/project.model.ts';

//  https://api.slack.com/web

let app: App | null = null;

function slackApp(): App {
  if (!app) throw new Error('Slack app is not running');
  return app;
}

if (process.env.NODE_ENV !== 'test') {
  app = new App({
    token: process.env.SLACK_BOT_TOKEN,
    signingSecret: process.env.SLACK_SIGNING_SECRET,
  });
}

// Checks DB every monday (1) for slack messages to schedule this week
// cron.schedule("* * * * 1", () => {});

// TODO: Refactor this server out of the router. This server instance is breaking the tests.
if (process.env.NODE_ENV !== 'test') {
  (async () => {
    await slackApp().start(4050);
    console.log('Connected to Slack');
  })();
}

// Finds Id number of channel
router.get('/findId', (req, res) => {
  publishMessage();
  findEvent(req, res);
  // findProject();
});

// uses Id number to send message to said channel
router.post('/postMeeting/:id', (req, res) => {
  publishMessage1();
});

async function findConversation(name: string) {
  let conversationId: string | undefined;
  try {
    const result = await slackApp().client.conversations.list({
      token: process.env.SLACK_BOT_TOKEN,
    });

    for (const channel of result.channels as { name?: string; id?: string }[]) {
      if (channel.name === name) {
        conversationId = channel.id;

        console.log(`Found conversation ID: ${conversationId}`);
        break;
      }
    }
  } catch (error) {
    console.error(error);
  }
}

async function publishMessage(_id?: string, _text?: string) {
  try {
    const result = await slackApp().client.chat.postMessage({
      token: process.env.SLACK_BOT_TOKEN,
      channel: process.env.SLACK_CHANNEL_ID as string,
      text: 'Slack Message Publish',
    });

    console.log(result);
  } catch (error) {
    console.error(error);
  }
}

async function publishMessage1(id?: string, text?: string) {
  try {
    const result = await slackApp().client.chat.postMessage({
      token: process.env.SLACK_BOT_TOKEN,
      // postMeeting calls this without a channel or text, so both are undefined there.
      channel: id as string,
      text: text as string,
    });

    console.log(result);
  } catch (error) {
    console.error(error);
  }
}

async function findEvent(_req: Request, res: Response) {
  Event.find({})
    .then((events) => {
      console.log('EVENTS', events);
      return res.status(200).send(events);
    })
    .catch((err) => {
      console.log(err);
      return res.sendStatus(400);
    });
}

async function findProject(_req: Request, res: Response) {
  Project.find({})
    .then((project) => {
      for (const cur of project) {
        console.log('PROJECT', cur.name);
      }
      return res.status(200).send(project);
    })
    .catch((err) => {
      console.log(err);
      return res.sendStatus(400);
    });
}
export default router;

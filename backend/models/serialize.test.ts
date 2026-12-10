import mongoose from 'mongoose';
import { describe, expect, it } from 'vitest';
import { Event } from './event.model.ts';
import { Question } from './question.model.ts';
import { RecurringEvent } from './recurringEvent.model.ts';
import { RefreshToken } from './refreshToken.model.ts';
import { TimeTracker } from './timeTracker.model.ts';

// Each case guards a serialize() read that once pointed at a field the schema
// does not define, so the payload field was always undefined.
describe('serialize() reads fields the schema defines', () => {
  it('Event.serialize returns the description', () => {
    const event = new Event({ name: 'Hack night', description: 'Weekly meeting' });
    expect(event.serialize().description).toBe('Weekly meeting');
  });

  it('RecurringEvent.serialize returns the description', () => {
    const event = new RecurringEvent({ name: 'Hack night', description: 'Weekly meeting' });
    expect(event.serialize().description).toBe('Weekly meeting');
  });

  it('RefreshToken.serialize returns deviceInfo from the nested path', () => {
    const token = new RefreshToken({
      hash: 'abc',
      deviceInfo: { ipAddress: '10.0.0.1', deviceType: 'phone' },
    });
    expect(token.serialize().deviceInfo).toEqual({ ipAddress: '10.0.0.1', deviceType: 'phone' });
  });

  it('TimeTracker.serialize returns the user id and has no selectedAnswer', () => {
    const userId = new mongoose.Types.ObjectId();
    const tracker = new TimeTracker({ user: userId });
    const serialized = tracker.serialize();
    expect(serialized.user.userId?.toString()).toBe(userId.toString());
    expect(serialized).not.toHaveProperty('selectedAnswer');
  });

  it('Question.serialize has no inputType', () => {
    const question = new Question({ questionText: 'Why?', answers: { answerOneText: 'a' } });
    expect(question.serialize()).not.toHaveProperty('inputType');
  });
});

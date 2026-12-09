import { CheckIn } from './checkIn.model.ts';
import { Event } from './event.model.ts';
import { Project } from './project.model.ts';
import { ProjectTeamMember } from './projectTeamMember.model.ts';
import { Question } from './question.model.ts';
import { RecurringEvent } from './recurringEvent.model.ts';
import { Role } from './role.model.ts';
import { User } from './user.model.ts';
import { RefreshToken } from './refreshToken.model.ts';

import mongoose from 'mongoose';
mongoose.Promise = global.Promise;

export type { CheckInDocument } from './checkIn.model.ts';
export type { EventDocument } from './event.model.ts';
export type { ProjectDocument } from './project.model.ts';
export type { ProjectTeamMemberDocument } from './projectTeamMember.model.ts';
export type { QuestionDocument } from './question.model.ts';
export type { RecurringEventDocument } from './recurringEvent.model.ts';
export type { RefreshTokenDocument } from './refreshToken.model.ts';
export type { RoleDocument } from './role.model.ts';
export type { UserDocument } from './user.model.ts';

export {
  CheckIn,
  Event,
  Project,
  ProjectTeamMember,
  Question,
  RecurringEvent,
  Role,
  User,
  RefreshToken,
};

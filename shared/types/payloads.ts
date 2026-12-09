// JSON shapes returned by the backend models' serialize() methods, as the
// client receives them: ObjectIds and Dates arrive as strings. Fields are
// optional because the Mongoose schemas do not mark them required.

export interface CheckInPayload {
  id: string;
  userId?: string;
  eventId?: string;
  checkedIn?: boolean;
  createdDate?: string;
}

export interface EventPayload {
  id: string;
  name?: string;
  location?: { city?: string; state?: string; country?: string };
  hacknight?: string;
  eventType?: string;
  // Never populated today: serialize() reads a field the schema does not define.
  description?: undefined;
  project?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  hours?: number;
  createdDate?: string;
  checkInReady?: boolean;
  videoConferenceLink?: string;
  owner?: { ownerId?: number };
  recurringEventLink?: { recurringEventId?: string };
}

export interface ProjectPayload {
  id: string;
  name?: string;
  description?: string;
  githubIdentifier?: string;
  projectStatus?: string;
  location?: string;
  createdDate?: string;
  completedDate?: string;
  githubUrl?: string;
  slackUrl?: string;
  googleDriveUrl?: string;
  googleDriveId?: string;
  hflaWebsiteUrl?: string;
  videoConferenceLink?: string;
  lookingDescription?: string;
  recruitingCategories?: string[];
  partners?: string[];
  managedByUsers?: string[];
  onboardOffboardVisible?: boolean;
}

export interface ProjectTeamMemberPayload {
  id: string;
  userId?: string;
  projectId?: string;
  teamMemberStatus?: string;
  vrmsProjectAdmin?: boolean;
  roleOnProject?: string;
  joinedDate?: string;
  leftDate?: string;
  leftReason?: string;
  githubPermissionLevel?: string;
  onProjectGithub?: boolean;
  onProjectGoogleDrive?: boolean;
}

export interface QuestionPayload {
  id: string;
  questionText?: string;
  htmlName?: string;
  // Never populated today: serialize() reads a field the schema does not define.
  inputType?: undefined;
  answers?: {
    answerOneText?: string;
    answerTwoText?: string;
    answerThreeText?: string;
    answerFourText?: string;
  };
}

export interface RecurringEventPayload {
  id: string;
  name?: string;
  location?: { city?: string; state?: string; country?: string };
  hacknight?: (string | undefined)[];
  brigade?: string;
  eventType?: string;
  // Never populated today: serialize() reads a field the schema does not define.
  description?: undefined;
  project?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  hours?: number;
  createdDate?: string;
  checkInReady?: boolean;
  videoConferenceLink?: string;
  owner?: { ownerId?: string };
}

export interface RefreshTokenPayload {
  id: string;
  createdAt?: string;
  expiresAt?: string;
  // Both fields read top-level properties the schema does not define, so they are always undefined.
  deviceInfo?: { ipAddress?: undefined; deviceType?: undefined };
}

export interface TimeTrackerPayload {
  id: string;
  user?: { userId?: undefined };
  // Never populated today: serialize() reads a field the schema does not define.
  selectedAnswer?: undefined;
  startDate?: string;
  endDate?: string;
}

export interface UserPayload {
  id: string;
  name?: { firstName?: string; lastName?: string };
  email?: string;
  accessLevel?: string;
  createdDate?: string;
  currentRole?: string;
  desiredRole?: string;
  newMember?: boolean;
  currentJobTitle?: string;
  desiredJobTitle?: string;
  skillsToMatch?: string[];
  firstAttended?: string;
  attendanceReason?: string;
  projects?: string[];
  phone?: string;
  textingOk?: boolean;
  slackName?: string;
  isHflaGithubMember?: boolean;
  githubPublic2FA?: boolean;
  availability?: string;
  managedProjects?: string[];
  isActive?: boolean;
}

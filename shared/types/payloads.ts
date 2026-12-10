// JSON shapes of the documents the backend endpoints send. Routes and
// controllers respond with the Mongoose document itself, not serialize(), so
// each shape has _id, __v and every schema field, with ObjectIds and Dates as
// strings. Fields are optional because the schemas do not mark them required
// and documents created before a field was added lack it.

export interface CheckInPayload {
  _id: string;
  __v?: number;
  userId?: string;
  eventId?: string;
  checkedIn?: boolean;
  createdDate?: string;
}

export interface EventPayload {
  _id: string;
  __v?: number;
  name?: string;
  location?: { city?: string; state?: string; country?: string };
  hacknight?: string;
  eventType?: string;
  description?: string;
  project?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  hours?: number;
  createdDate?: string;
  updatedDate?: string;
  checkInReady?: boolean;
  videoConferenceLink?: string;
  owner?: { ownerId?: number };
  recurringEventLink?: { recurringEventId?: string };
}

export interface ProjectPayload {
  _id: string;
  __v?: number;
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
  _id: string;
  __v?: number;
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
  _id: string;
  __v?: number;
  questionText?: string;
  htmlName?: string;
  answers?: {
    answerOneText?: string;
    answerTwoText?: string;
    answerThreeText?: string;
    answerFourText?: string;
  };
}

export interface RecurringEventPayload {
  _id: string;
  __v?: number;
  name?: string;
  location?: { city?: string; state?: string; country?: string };
  hacknight?: string;
  brigade?: string;
  eventType?: string;
  description?: string;
  project?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  hours?: number;
  createdDate?: string;
  updatedDate?: string;
  checkInReady?: boolean;
  videoConferenceLink?: string;
  owner?: { ownerId?: string };
}

export interface UserPayload {
  _id: string;
  __v?: number;
  name?: { firstName?: string; lastName?: string };
  email?: string;
  accessLevel?: string;
  role?: string;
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
  githubHandle?: string;
  phone?: string;
  textingOk?: boolean;
  slackName?: string;
  isHflaGithubMember?: boolean;
  githubPublic2FA?: boolean;
  availability?: string;
  managedProjects?: string[];
  isActive?: boolean;
}

// Body of POST /api/auth/refresh-access-token. Tokens stay in HttpOnly
// cookies, so only the user and the expiry (epoch milliseconds) are sent.
export interface AuthSessionPayload {
  user: UserPayload;
  expiresAt: number;
}

// Body of GET /api/featureflags: PostHog's getAllFlags, whose values are a
// boolean or the variant key.
export type FeatureFlagsPayload = Record<string, string | boolean>;

// Item of GET /api/users/projectManagers: the controller adds these two fields.
export interface ProjectManagerPayload extends UserPayload {
  isProjectLead: true;
  managedProjectNames: string[];
}

// Body of PATCH /api/projects/:id, which sends both documents back.
export interface ManagedByUsersUpdatePayload {
  project: ProjectPayload;
  user: UserPayload;
}

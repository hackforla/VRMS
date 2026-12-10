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
  // GET /api/events, /api/events/:id and /api/events/nexteventbyproject/:id
  // populate project: the project document, or null when the event points at
  // a project that no longer exists. POST, PATCH and DELETE send the id string.
  project?: ProjectPayload | null;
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
  // GET /api/recurringevents and /api/recurringevents/internal populate
  // project: the project document, or null when the recurring event points at
  // a project that no longer exists. GET /api/recurringevents/:id, POST, PATCH
  // and DELETE send the id string.
  project?: ProjectPayload | null;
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

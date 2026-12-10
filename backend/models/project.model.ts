import mongoose from 'mongoose';

mongoose.Promise = global.Promise;

/*
Project Schema:
- id
- name
- description
- status (active/complete/paused)
- location
- createdDate
- completedDate
- githubUrl
Idea for the future: programmingLanguages, numberGithubContributions (pull these from github?)
*/

const projectSchema = new mongoose.Schema({
  name: { type: String, trim: true },
  description: { type: String, trim: true },
  githubIdentifier: { type: String, trim: true },
  projectStatus: { type: String }, // Active, Completed, or Paused
  location: { type: String, trim: true }, // DTLA, Westside, South LA, or Remote (hacknight)
  //teamMembers: { type: String },                    // commented since we should be able to get this from Project Team Members table
  createdDate: { type: Date, default: Date.now }, // date/time project was created
  completedDate: { type: Date }, // only if Status = Completed, date/time completed
  githubUrl: { type: String, trim: true }, // link to main repo
  slackUrl: { type: String, trim: true }, // link to Slack channel
  googleDriveUrl: { type: String, trim: true },
  googleDriveId: { type: String },
  hflaWebsiteUrl: { type: String, trim: true },
  videoConferenceLink: { type: String },
  lookingDescription: { type: String }, // narrative on what the project is looking for
  recruitingCategories: [{ type: String }], // same as global Skills picklist
  partners: [{ type: String }], // any third-party partners on the project, e.g. City of LA
  managedByUsers: [{ type: String }], // Which users may manage this project.
  onboardOffboardVisible: { type: Boolean, default: true }, // Whether onboarding/offboarding forms are visible on the project page
}, {
  methods: {
    serialize() {
  return {
    id: this._id,
    name: this.name,
    description: this.description,
    githubIdentifier: this.githubIdentifier,
    // owner: this.owner,
    projectStatus: this.projectStatus,
    location: this.location,
    //teamMembers: this.teamMembers,
    createdDate: this.createdDate,
    completedDate: this.completedDate,
    githubUrl: this.githubUrl,
    slackUrl: this.slackUrl,
    googleDriveUrl: this.googleDriveUrl,
    googleDriveId: this.googleDriveId,
    hflaWebsiteUrl: this.hflaWebsiteUrl,
    videoConferenceLink: this.videoConferenceLink,
    lookingDescription: this.lookingDescription,
    recruitingCategories: this.recruitingCategories,
    partners: this.partners,
    managedByUsers: this.managedByUsers,
    onboardOffboardVisible: this.onboardOffboardVisible,
  };
    },
  },
});


const Project = mongoose.model('Project', projectSchema);

type ProjectDocument = InstanceType<typeof Project>;

export { Project };
export type { ProjectDocument };

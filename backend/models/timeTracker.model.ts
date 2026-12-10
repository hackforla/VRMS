import mongoose from 'mongoose';

mongoose.Promise = global.Promise;

const timeTrackerSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Project",
  },
  category: { type: String }, // picklist with 4 options: Development, Design/UX, Product/Project Management, Other
  notes: { type: String },
  startDate: { type: Date },
  endDate: { type: Date },
}, {
  methods: {
    serialize() {
  return {
    id: this._id,
    user: {
      userId: this.user,
    },
    startDate: this.startDate,
    endDate: this.endDate,
  };
    },
  },
});


const TimeTracker = mongoose.model("TimeTracker", timeTrackerSchema);

type TimeTrackerDocument = InstanceType<typeof TimeTracker>;

export { TimeTracker };
export type { TimeTrackerDocument };

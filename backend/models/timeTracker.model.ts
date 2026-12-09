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
      // @ts-expect-error user is an ObjectId reference with no userId, so this is always undefined; kept to leave the API payload unchanged
      userId: this.user.userId,
    },
    // @ts-expect-error the schema has no selectedAnswer, so it is always undefined; kept to leave the API payload unchanged
    selectedAnswer: this.selectedAnswer,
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

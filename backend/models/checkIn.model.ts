import mongoose from 'mongoose';

mongoose.Promise = global.Promise;

const checkInSchema = new mongoose.Schema(
  {
    userId: { type: String },
    eventId: { type: String },
    checkedIn: { type: Boolean, default: true },
    createdDate: { type: Date, default: Date.now },
  },
  {
    methods: {
      serialize() {
        return {
          id: this._id,
          userId: this.userId,
          eventId: this.eventId,
          checkedIn: this.checkedIn,
          createdDate: this.createdDate,
        };
      },
    },
  },
);

const CheckIn = mongoose.model("CheckIn", checkInSchema);
type CheckInDocument = InstanceType<typeof CheckIn>;

export { CheckIn };
export type { CheckInDocument };

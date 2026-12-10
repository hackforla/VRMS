import mongoose from 'mongoose';

const Role = mongoose.model(
  "Role",
  new mongoose.Schema({
    name: { type: String },
  })
);

type RoleDocument = InstanceType<typeof Role>;

export { Role };
export type { RoleDocument };

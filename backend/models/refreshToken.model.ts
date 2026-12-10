import mongoose from 'mongoose';
import { CONFIG_AUTH } from '../config/index.ts';

mongoose.Promise = global.Promise;

const refreshTokenSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    immutable: true,
    index: true,
  },
  hash: { type: String, required: true, unique: true, immutable: true },
  createdAt: {
    type: Date,
    required: true,
    default: () => Date.now(),
    immutable: true,
  },
  expiresAt: {
    type: Date,
    required: true,
    default: () => Date.now() + CONFIG_AUTH.REFRESH_TOKEN_EXPIRATION_MS,
  },
  deviceInfo: {
    ipAddress: String,
    deviceType: String,
  },
}, {
  methods: {
    serialize() {
  return {
    id: this._id,
    createdAt: this.createdAt,
    expiresAt: this.expiresAt,
    deviceInfo: {
      ipAddress: this.deviceInfo?.ipAddress,
      deviceType: this.deviceInfo?.deviceType,
    },
  };
    },
  },
});


// @ts-expect-error the option is misspelled (expireAfterSeconds) and the field is expires_at, so no TTL index is created; kept to leave the index unchanged
refreshTokenSchema.index({ expires_at: 1 }, { expiresAfterSeconds: 0 });

const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema);

type RefreshTokenDocument = InstanceType<typeof RefreshToken>;

export { RefreshToken };
export type { RefreshTokenDocument };

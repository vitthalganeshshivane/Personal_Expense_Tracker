import mongoose from 'mongoose';

const AccountSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required.'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Account name is required.'],
      trim: true,
      minlength: [1, 'Account name cannot be empty.'],
      maxlength: [80, 'Account name cannot exceed 80 characters.'],
    },
    openingBalancePaise: {
      type: Number,
      required: true,
      default: 0,
      validate: {
        validator: (v) => Number.isInteger(v) && v >= 0,
        message: 'Opening balance must be a non-negative integer in paise.',
      },
    },
    status: {
      type: String,
      enum: {
        values: ['active', 'archived'],
        message: 'Account status must be active or archived.',
      },
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

AccountSchema.index({ userId: 1, status: 1, createdAt: 1 });
AccountSchema.index({ userId: 1, name: 1 });

// Evict stale HMR-cached model if schema was updated during next dev
if (mongoose.models.Account && !mongoose.models.Account.schema.path('userId')) {
  mongoose.deleteModel('Account');
}

export default mongoose.models.Account || mongoose.model('Account', AccountSchema);

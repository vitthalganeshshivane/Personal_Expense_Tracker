import mongoose from 'mongoose';

const TransferSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required.'],
      index: true,
    },
    fromAccountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Account',
      required: [true, 'Source account is required.'],
      index: true,
    },
    toAccountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Account',
      required: [true, 'Destination account is required.'],
      index: true,
    },
    amountPaise: {
      type: Number,
      required: [true, 'Transfer amount is required.'],
      validate: {
        validator: (v) => Number.isInteger(v) && v > 0,
        message: 'Transfer amount must be a positive integer in paise.',
      },
    },
    note: {
      type: String,
      default: '',
      trim: true,
      maxlength: [300, 'Note cannot exceed 300 characters.'],
    },
    transferDate: {
      type: Date,
      required: [true, 'Transfer date is required.'],
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

TransferSchema.index({ userId: 1, transferDate: -1, createdAt: -1 });

if (mongoose.models.Transfer && !mongoose.models.Transfer.schema.path('userId')) {
  mongoose.deleteModel('Transfer');
}

export default mongoose.models.Transfer || mongoose.model('Transfer', TransferSchema);

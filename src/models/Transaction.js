import mongoose from 'mongoose';

const TransactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required.'],
      index: true,
    },
    accountId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Account',
      required: [true, 'Account is required.'],
      index: true,
    },
    type: {
      type: String,
      enum: {
        values: ['received', 'spent'],
        message: 'Transaction type must be received or spent.',
      },
      required: [true, 'Transaction type is required.'],
      index: true,
    },
    amountPaise: {
      type: Number,
      required: [true, 'Amount is required.'],
      validate: {
        validator: (v) => Number.isInteger(v) && v > 0,
        message: 'Transaction amount must be a positive integer in paise.',
      },
    },
    note: {
      type: String,
      default: '',
      trim: true,
      maxlength: [300, 'Note cannot exceed 300 characters.'],
    },
    transactionDate: {
      type: Date,
      required: [true, 'Transaction date is required.'],
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

TransactionSchema.index({ userId: 1, accountId: 1, transactionDate: -1 });
TransactionSchema.index({ userId: 1, transactionDate: -1, createdAt: -1 });

if (mongoose.models.Transaction && !mongoose.models.Transaction.schema.path('userId')) {
  mongoose.deleteModel('Transaction');
}

export default mongoose.models.Transaction || mongoose.model('Transaction', TransactionSchema);

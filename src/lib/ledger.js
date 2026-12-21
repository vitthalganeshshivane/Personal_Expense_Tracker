import mongoose from 'mongoose';
import Account from '@/models/Account';
import Transaction from '@/models/Transaction';
import Transfer from '@/models/Transfer';
import { connectDB, supportsMongoTransactions } from '@/lib/mongodb';
import { parseAmountToPaise, formatPaiseToINR } from '@/lib/money';
import { ApiError, escapeRegex, isValidObjectId, parseValidDate } from '@/lib/validation';

const globalForLocks = globalThis;
if (!globalForLocks._accountMutexMap) {
  globalForLocks._accountMutexMap = new Map();
}

function toUserObjectId(userId) {
  const str = String(userId || '');
  if (!isValidObjectId(str)) {
    throw new ApiError(401, 'Invalid user session.');
  }
  return new mongoose.Types.ObjectId(str);
}

/**
 * Acquires per-tenant, per-account async mutexes in sorted ID order to prevent concurrent
 * balance races (especially important on standalone MongoDB without multi-doc transactions).
 * If the deployment supports MongoDB replica-set transactions, also executes inside a session.
 */
async function withAccountLocks(userId, accountIds, fn) {
  const uniqueSorted = [...new Set(accountIds.map((id) => `${userId}:${String(id)}`))].sort();
  const mutexMap = globalForLocks._accountMutexMap;

  const releases = [];
  for (const key of uniqueSorted) {
    const prev = mutexMap.get(key) || Promise.resolve();
    let releaseCurrent;
    const current = new Promise((resolve) => {
      releaseCurrent = resolve;
    });
    const chained = prev.then(() => current);
    mutexMap.set(key, chained);
    await prev;
    releases.push(() => {
      releaseCurrent();
      if (mutexMap.get(key) === chained) {
        mutexMap.delete(key);
      }
    });
  }

  try {
    if (supportsMongoTransactions()) {
      const session = await mongoose.startSession();
      try {
        let result;
        await session.withTransaction(async () => {
          result = await fn(session);
        });
        return result;
      } finally {
        await session.endSession();
      }
    }
    return await fn(null);
  } finally {
    for (let i = releases.length - 1; i >= 0; i -= 1) {
      releases[i]();
    }
  }
}

function sessionOpt(session) {
  return session ? { session } : {};
}

/**
 * Derives a single account's balance directly from the tenant-scoped ledger:
 * Current Balance = Opening Balance + Total Received - Total Spent + Incoming Transfers - Outgoing Transfers
 */
export async function calculateAccountBalancePaise(userId, accountId, session = null) {
  const userObjId = toUserObjectId(userId);
  if (!isValidObjectId(String(accountId))) {
    throw new ApiError(400, 'Invalid account ID.');
  }

  const objId = new mongoose.Types.ObjectId(String(accountId));
  const account = await Account.findOne(
    { _id: objId, userId: userObjId },
    null,
    sessionOpt(session)
  ).lean();
  if (!account) {
    throw new ApiError(404, 'Account not found.');
  }

  const txAgg = Transaction.aggregate([
    { $match: { userId: userObjId, accountId: objId } },
    { $group: { _id: '$type', total: { $sum: '$amountPaise' } } },
  ]);
  if (session) txAgg.session(session);

  const inAgg = Transfer.aggregate([
    { $match: { userId: userObjId, toAccountId: objId } },
    { $group: { _id: null, total: { $sum: '$amountPaise' } } },
  ]);
  if (session) inAgg.session(session);

  const outAgg = Transfer.aggregate([
    { $match: { userId: userObjId, fromAccountId: objId } },
    { $group: { _id: null, total: { $sum: '$amountPaise' } } },
  ]);
  if (session) outAgg.session(session);

  const [txRows, inRows, outRows] = await Promise.all([txAgg, inAgg, outAgg]);

  let totalReceivedPaise = 0;
  let totalSpentPaise = 0;
  for (const row of txRows) {
    if (row._id === 'received') totalReceivedPaise = row.total;
    if (row._id === 'spent') totalSpentPaise = row.total;
  }

  const incomingTransfersPaise = inRows[0]?.total || 0;
  const outgoingTransfersPaise = outRows[0]?.total || 0;

  const currentBalancePaise =
    account.openingBalancePaise +
    totalReceivedPaise -
    totalSpentPaise +
    incomingTransfersPaise -
    outgoingTransfersPaise;

  return {
    account,
    openingBalancePaise: account.openingBalancePaise,
    totalReceivedPaise,
    totalSpentPaise,
    incomingTransfersPaise,
    outgoingTransfersPaise,
    currentBalancePaise,
  };
}

/**
 * Returns all accounts belonging to userId with ledger-derived balances,
 * plus the collective balance across all active accounts of that user.
 */
export async function getAccountsWithBalances(userId, { status } = {}) {
  await connectDB();
  const userObjId = toUserObjectId(userId);

  const filter = { userId: userObjId };
  if (status === 'active' || status === 'archived') {
    filter.status = status;
  }

  const [allAccounts, txTotals, inTotals, outTotals] = await Promise.all([
    Account.find(filter).sort({ status: 1, createdAt: 1 }).lean(),
    Transaction.aggregate([
      { $match: { userId: userObjId } },
      {
        $group: {
          _id: { accountId: '$accountId', type: '$type' },
          total: { $sum: '$amountPaise' },
          count: { $sum: 1 },
        },
      },
    ]),
    Transfer.aggregate([
      { $match: { userId: userObjId } },
      { $group: { _id: '$toAccountId', total: { $sum: '$amountPaise' } } },
    ]),
    Transfer.aggregate([
      { $match: { userId: userObjId } },
      { $group: { _id: '$fromAccountId', total: { $sum: '$amountPaise' } } },
    ]),
  ]);

  const txMap = new Map();
  for (const row of txTotals) {
    const key = String(row._id.accountId);
    const entry = txMap.get(key) || { received: 0, spent: 0, count: 0 };
    if (row._id.type === 'received') entry.received = row.total;
    if (row._id.type === 'spent') entry.spent = row.total;
    entry.count += row.count;
    txMap.set(key, entry);
  }

  const inMap = new Map(inTotals.map((r) => [String(r._id), r.total]));
  const outMap = new Map(outTotals.map((r) => [String(r._id), r.total]));

  let collectiveBalancePaise = 0;

  const accounts = allAccounts.map((acc) => {
    const id = String(acc._id);
    const tx = txMap.get(id) || { received: 0, spent: 0, count: 0 };
    const incomingTransfersPaise = inMap.get(id) || 0;
    const outgoingTransfersPaise = outMap.get(id) || 0;
    const currentBalancePaise =
      acc.openingBalancePaise +
      tx.received -
      tx.spent +
      incomingTransfersPaise -
      outgoingTransfersPaise;

    if (acc.status === 'active') {
      collectiveBalancePaise += currentBalancePaise;
    }

    return {
      _id: id,
      name: acc.name,
      openingBalancePaise: acc.openingBalancePaise,
      status: acc.status,
      totalReceivedPaise: tx.received,
      totalSpentPaise: tx.spent,
      incomingTransfersPaise,
      outgoingTransfersPaise,
      transactionCount: tx.count,
      currentBalancePaise,
      createdAt: acc.createdAt,
      updatedAt: acc.updatedAt,
    };
  });

  if (status === 'archived') {
    const activeData = await getAccountsWithBalances(userId, { status: 'active' });
    collectiveBalancePaise = activeData.collectiveBalancePaise;
  }

  return { accounts, collectiveBalancePaise };
}

export async function createAccount(userId, { name, openingBalance = 0 }) {
  await connectDB();
  const userObjId = toUserObjectId(userId);

  const trimmedName = typeof name === 'string' ? name.trim() : '';
  if (!trimmedName) {
    throw new ApiError(400, 'Account name is required.');
  }
  if (trimmedName.length > 80) {
    throw new ApiError(400, 'Account name cannot exceed 80 characters.');
  }

  const parsedBalance = parseAmountToPaise(openingBalance === '' ? '0' : openingBalance, {
    allowZero: true,
  });
  if (!parsedBalance.ok) {
    throw new ApiError(400, parsedBalance.error);
  }

  const duplicate = await Account.findOne({
    userId: userObjId,
    name: { $regex: new RegExp(`^${escapeRegex(trimmedName)}$`, 'i') },
  }).lean();
  if (duplicate) {
    throw new ApiError(409, `An account named "${duplicate.name}" already exists.`);
  }

  const created = await Account.create({
    userId: userObjId,
    name: trimmedName,
    openingBalancePaise: parsedBalance.paise,
    status: 'active',
  });

  return {
    _id: String(created._id),
    name: created.name,
    openingBalancePaise: created.openingBalancePaise,
    status: created.status,
    totalReceivedPaise: 0,
    totalSpentPaise: 0,
    incomingTransfersPaise: 0,
    outgoingTransfersPaise: 0,
    transactionCount: 0,
    currentBalancePaise: created.openingBalancePaise,
    createdAt: created.createdAt,
    updatedAt: created.updatedAt,
  };
}

export async function updateAccount(userId, id, updates) {
  await connectDB();
  const userObjId = toUserObjectId(userId);
  if (!isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid account ID.');
  }

  return withAccountLocks(userId, [id], async (session) => {
    const ledger = await calculateAccountBalancePaise(userId, id, session);
    const { account } = ledger;

    const nextFields = {};

    if (updates.name !== undefined) {
      const trimmed = typeof updates.name === 'string' ? updates.name.trim() : '';
      if (!trimmed) {
        throw new ApiError(400, 'Account name cannot be empty.');
      }
      if (trimmed.length > 80) {
        throw new ApiError(400, 'Account name cannot exceed 80 characters.');
      }
      const duplicate = await Account.findOne(
        {
          userId: userObjId,
          _id: { $ne: account._id },
          name: { $regex: new RegExp(`^${escapeRegex(trimmed)}$`, 'i') },
        },
        null,
        sessionOpt(session)
      ).lean();
      if (duplicate) {
        throw new ApiError(409, `An account named "${duplicate.name}" already exists.`);
      }
      nextFields.name = trimmed;
    }

    if (updates.openingBalance !== undefined) {
      const parsed = parseAmountToPaise(updates.openingBalance, { allowZero: true });
      if (!parsed.ok) {
        throw new ApiError(400, parsed.error);
      }
      const delta = parsed.paise - account.openingBalancePaise;
      if (ledger.currentBalancePaise + delta < 0) {
        throw new ApiError(
          422,
          `Cannot reduce opening balance to ${formatPaiseToINR(parsed.paise)} because it would make the account balance negative (${formatPaiseToINR(ledger.currentBalancePaise + delta)}).`
        );
      }
      nextFields.openingBalancePaise = parsed.paise;
    }

    if (updates.status !== undefined) {
      if (updates.status !== 'active' && updates.status !== 'archived') {
        throw new ApiError(400, 'Account status must be active or archived.');
      }
      nextFields.status = updates.status;
    }

    if (Object.keys(nextFields).length === 0) {
      throw new ApiError(400, 'No valid fields provided to update.');
    }

    await Account.updateOne(
      { _id: account._id, userId: userObjId },
      { $set: nextFields },
      sessionOpt(session)
    );
    const updatedLedger = await calculateAccountBalancePaise(userId, id, session);

    return {
      _id: String(updatedLedger.account._id),
      name: updatedLedger.account.name,
      openingBalancePaise: updatedLedger.openingBalancePaise,
      status: updatedLedger.account.status,
      totalReceivedPaise: updatedLedger.totalReceivedPaise,
      totalSpentPaise: updatedLedger.totalSpentPaise,
      incomingTransfersPaise: updatedLedger.incomingTransfersPaise,
      outgoingTransfersPaise: updatedLedger.outgoingTransfersPaise,
      currentBalancePaise: updatedLedger.currentBalancePaise,
      createdAt: updatedLedger.account.createdAt,
      updatedAt: updatedLedger.account.updatedAt,
    };
  });
}

export async function deleteAccount(userId, id) {
  await connectDB();
  const userObjId = toUserObjectId(userId);
  if (!isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid account ID.');
  }

  return withAccountLocks(userId, [id], async (session) => {
    const objId = new mongoose.Types.ObjectId(id);
    const account = await Account.findOne(
      { _id: objId, userId: userObjId },
      null,
      sessionOpt(session)
    ).lean();
    if (!account) {
      throw new ApiError(404, 'Account not found.');
    }

    const [txCount, transferCount] = await Promise.all([
      Transaction.countDocuments({ userId: userObjId, accountId: objId }, sessionOpt(session)),
      Transfer.countDocuments(
        {
          userId: userObjId,
          $or: [{ fromAccountId: objId }, { toAccountId: objId }],
        },
        sessionOpt(session)
      ),
    ]);

    if (txCount > 0 || transferCount > 0) {
      throw new ApiError(
        409,
        'Account has transaction or transfer history and cannot be permanently deleted. Archive it instead to preserve ledger integrity.'
      );
    }

    await Account.deleteOne({ _id: objId, userId: userObjId }, sessionOpt(session));
    return { deleted: true, _id: id };
  });
}

function getSignedEffect(type, amountPaise) {
  return type === 'received' ? amountPaise : -amountPaise;
}

export async function createTransaction(
  userId,
  { accountId, type, amount, note = '', transactionDate }
) {
  await connectDB();
  const userObjId = toUserObjectId(userId);

  if (!isValidObjectId(accountId)) {
    throw new ApiError(400, 'Please select a valid account.');
  }
  if (type !== 'received' && type !== 'spent') {
    throw new ApiError(400, 'Transaction type must be "received" or "spent".');
  }
  if (typeof note !== 'string') {
    throw new ApiError(400, 'Note must be text.');
  }
  const trimmedNote = note.trim();
  if (trimmedNote.length > 300) {
    throw new ApiError(400, 'Note cannot exceed 300 characters.');
  }

  const parsedAmount = parseAmountToPaise(amount);
  if (!parsedAmount.ok) {
    throw new ApiError(400, parsedAmount.error);
  }

  const parsedDate = parseValidDate(transactionDate || new Date().toISOString().slice(0, 10));
  if (!parsedDate.ok) {
    throw new ApiError(400, parsedDate.error);
  }

  return withAccountLocks(userId, [accountId], async (session) => {
    const ledger = await calculateAccountBalancePaise(userId, accountId, session);
    if (ledger.account.status !== 'active') {
      throw new ApiError(
        422,
        `Account "${ledger.account.name}" is archived. Activate it before recording transactions.`
      );
    }

    if (type === 'spent' && parsedAmount.paise > ledger.currentBalancePaise) {
      throw new ApiError(
        422,
        `Insufficient balance in ${ledger.account.name}. Available: ${formatPaiseToINR(
          ledger.currentBalancePaise
        )}, attempted expense: ${formatPaiseToINR(parsedAmount.paise)}.`
      );
    }

    const [created] = await Transaction.create(
      [
        {
          userId: userObjId,
          accountId: ledger.account._id,
          type,
          amountPaise: parsedAmount.paise,
          note: trimmedNote,
          transactionDate: parsedDate.date,
        },
      ],
      sessionOpt(session)
    );

    const newBalancePaise =
      ledger.currentBalancePaise + getSignedEffect(type, parsedAmount.paise);

    return {
      transaction: {
        _id: String(created._id),
        accountId: String(created.accountId),
        accountName: ledger.account.name,
        type: created.type,
        amountPaise: created.amountPaise,
        note: created.note,
        transactionDate: created.transactionDate,
        createdAt: created.createdAt,
        updatedAt: created.updatedAt,
      },
      accountBalancePaise: newBalancePaise,
    };
  });
}

export async function updateTransaction(userId, id, updates) {
  await connectDB();
  const userObjId = toUserObjectId(userId);
  if (!isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid transaction ID.');
  }

  const existing = await Transaction.findOne({ _id: id, userId: userObjId }).lean();
  if (!existing) {
    throw new ApiError(404, 'Transaction not found.');
  }

  const nextAccountId =
    updates.accountId !== undefined ? String(updates.accountId) : String(existing.accountId);
  const nextType = updates.type !== undefined ? updates.type : existing.type;
  const nextNote = updates.note !== undefined ? updates.note : existing.note;

  if (!isValidObjectId(nextAccountId)) {
    throw new ApiError(400, 'Please select a valid account.');
  }
  if (nextType !== 'received' && nextType !== 'spent') {
    throw new ApiError(400, 'Transaction type must be "received" or "spent".');
  }
  if (typeof nextNote !== 'string') {
    throw new ApiError(400, 'Note must be text.');
  }
  const trimmedNote = nextNote.trim();
  if (trimmedNote.length > 300) {
    throw new ApiError(400, 'Note cannot exceed 300 characters.');
  }

  let nextAmountPaise = existing.amountPaise;
  if (updates.amount !== undefined) {
    const parsed = parseAmountToPaise(updates.amount);
    if (!parsed.ok) {
      throw new ApiError(400, parsed.error);
    }
    nextAmountPaise = parsed.paise;
  }

  let nextDate = existing.transactionDate;
  if (updates.transactionDate !== undefined) {
    const parsedDate = parseValidDate(updates.transactionDate);
    if (!parsedDate.ok) {
      throw new ApiError(400, parsedDate.error);
    }
    nextDate = parsedDate.date;
  }

  const lockIds = [String(existing.accountId), nextAccountId];

  return withAccountLocks(userId, lockIds, async (session) => {
    const currentTx = await Transaction.findOne(
      { _id: id, userId: userObjId },
      null,
      sessionOpt(session)
    ).lean();
    if (!currentTx) {
      throw new ApiError(404, 'Transaction not found.');
    }

    const oldAccountId = String(currentTx.accountId);
    const oldEffect = getSignedEffect(currentTx.type, currentTx.amountPaise);
    const newEffect = getSignedEffect(nextType, nextAmountPaise);

    if (oldAccountId === nextAccountId) {
      const ledger = await calculateAccountBalancePaise(userId, oldAccountId, session);
      if (ledger.account.status !== 'active') {
        throw new ApiError(
          422,
          `Account "${ledger.account.name}" is archived. Activate it before editing its transactions.`
        );
      }
      const resultingBalance = ledger.currentBalancePaise - oldEffect + newEffect;
      if (resultingBalance < 0) {
        throw new ApiError(
          422,
          `Cannot update transaction: ${ledger.account.name} would drop to ${formatPaiseToINR(
            resultingBalance
          )}. Available balance before this change is ${formatPaiseToINR(
            ledger.currentBalancePaise - oldEffect
          )}.`
        );
      }
    } else {
      const [oldLedger, newLedger] = await Promise.all([
        calculateAccountBalancePaise(userId, oldAccountId, session),
        calculateAccountBalancePaise(userId, nextAccountId, session),
      ]);
      if (oldLedger.account.status !== 'active') {
        throw new ApiError(
          422,
          `Source account "${oldLedger.account.name}" is archived and cannot be modified.`
        );
      }
      if (newLedger.account.status !== 'active') {
        throw new ApiError(
          422,
          `Target account "${newLedger.account.name}" is archived.`
        );
      }
      const oldResulting = oldLedger.currentBalancePaise - oldEffect;
      if (oldResulting < 0) {
        throw new ApiError(
          422,
          `Cannot move transaction from ${oldLedger.account.name}: its balance would become negative (${formatPaiseToINR(
            oldResulting
          )}).`
        );
      }
      const newResulting = newLedger.currentBalancePaise + newEffect;
      if (newResulting < 0) {
        throw new ApiError(
          422,
          `Insufficient balance in ${newLedger.account.name}. Available: ${formatPaiseToINR(
            newLedger.currentBalancePaise
          )}.`
        );
      }
    }

    const updated = await Transaction.findOneAndUpdate(
      { _id: id, userId: userObjId },
      {
        $set: {
          accountId: new mongoose.Types.ObjectId(nextAccountId),
          type: nextType,
          amountPaise: nextAmountPaise,
          note: trimmedNote,
          transactionDate: nextDate,
        },
      },
      { new: true, ...sessionOpt(session) }
    ).lean();

    const targetAccount = await Account.findOne(
      { _id: nextAccountId, userId: userObjId },
      'name',
      sessionOpt(session)
    ).lean();

    return {
      transaction: {
        _id: String(updated._id),
        accountId: String(updated.accountId),
        accountName: targetAccount?.name || 'Unknown Account',
        type: updated.type,
        amountPaise: updated.amountPaise,
        note: updated.note,
        transactionDate: updated.transactionDate,
        createdAt: updated.createdAt,
        updatedAt: updated.updatedAt,
      },
    };
  });
}

export async function deleteTransaction(userId, id) {
  await connectDB();
  const userObjId = toUserObjectId(userId);
  if (!isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid transaction ID.');
  }

  const existing = await Transaction.findOne({ _id: id, userId: userObjId }).lean();
  if (!existing) {
    throw new ApiError(404, 'Transaction not found.');
  }

  const accountId = String(existing.accountId);

  return withAccountLocks(userId, [accountId], async (session) => {
    const currentTx = await Transaction.findOne(
      { _id: id, userId: userObjId },
      null,
      sessionOpt(session)
    ).lean();
    if (!currentTx) {
      throw new ApiError(404, 'Transaction not found.');
    }

    const ledger = await calculateAccountBalancePaise(userId, accountId, session);
    if (ledger.account.status !== 'active') {
      throw new ApiError(
        422,
        `Account "${ledger.account.name}" is archived. Activate it before deleting its transactions.`
      );
    }

    const effect = getSignedEffect(currentTx.type, currentTx.amountPaise);
    const balanceAfterDelete = ledger.currentBalancePaise - effect;
    if (balanceAfterDelete < 0) {
      throw new ApiError(
        422,
        `Cannot delete this received transaction because ${ledger.account.name} would drop to ${formatPaiseToINR(
          balanceAfterDelete
        )}.`
      );
    }

    await Transaction.deleteOne({ _id: currentTx._id, userId: userObjId }, sessionOpt(session));
    return { deleted: true, _id: id, accountBalancePaise: balanceAfterDelete };
  });
}

export async function listTransactions(
  userId,
  {
    accountId,
    type,
    startDate,
    endDate,
    search,
    sort = 'desc',
    page = 1,
    limit = 20,
  } = {}
) {
  await connectDB();
  const userObjId = toUserObjectId(userId);

  const match = { userId: userObjId };

  if (accountId && accountId !== 'all') {
    if (!isValidObjectId(accountId)) {
      throw new ApiError(400, 'Invalid account filter.');
    }
    match.accountId = new mongoose.Types.ObjectId(accountId);
  }

  if (type && type !== 'all') {
    if (type !== 'received' && type !== 'spent') {
      throw new ApiError(400, 'Invalid transaction type filter.');
    }
    match.type = type;
  }

  if (startDate || endDate) {
    match.transactionDate = {};
    if (startDate) {
      const parsedStart = parseValidDate(startDate);
      if (!parsedStart.ok) throw new ApiError(400, 'Invalid start date.');
      const d = new Date(parsedStart.date);
      d.setUTCHours(0, 0, 0, 0);
      match.transactionDate.$gte = d;
    }
    if (endDate) {
      const parsedEnd = parseValidDate(endDate);
      if (!parsedEnd.ok) throw new ApiError(400, 'Invalid end date.');
      const d = new Date(parsedEnd.date);
      d.setUTCHours(23, 59, 59, 999);
      match.transactionDate.$lte = d;
    }
  }

  if (search && String(search).trim()) {
    match.note = { $regex: new RegExp(escapeRegex(String(search).trim()), 'i') };
  }

  const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 20));
  const sortDir = sort === 'asc' ? 1 : -1;

  const [items, totalCount, totalsAgg] = await Promise.all([
    Transaction.find(match)
      .sort({ transactionDate: sortDir, createdAt: sortDir })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('accountId', 'name status')
      .lean(),
    Transaction.countDocuments(match),
    Transaction.aggregate([
      { $match: match },
      { $group: { _id: '$type', total: { $sum: '$amountPaise' } } },
    ]),
  ]);

  let totalReceivedPaise = 0;
  let totalSpentPaise = 0;
  for (const row of totalsAgg) {
    if (row._id === 'received') totalReceivedPaise = row.total;
    if (row._id === 'spent') totalSpentPaise = row.total;
  }

  const transactions = items.map((tx) => ({
    _id: String(tx._id),
    accountId: tx.accountId ? String(tx.accountId._id) : null,
    accountName: tx.accountId?.name || 'Unknown Account',
    accountStatus: tx.accountId?.status || 'active',
    type: tx.type,
    amountPaise: tx.amountPaise,
    note: tx.note,
    transactionDate: tx.transactionDate,
    createdAt: tx.createdAt,
    updatedAt: tx.updatedAt,
  }));

  return {
    transactions,
    pagination: {
      page: pageNum,
      limit: limitNum,
      totalCount,
      totalPages: Math.max(1, Math.ceil(totalCount / limitNum)),
    },
    totals: {
      totalReceivedPaise,
      totalSpentPaise,
      count: totalCount,
    },
  };
}

export async function createTransfer(
  userId,
  { fromAccountId, toAccountId, amount, note = '', transferDate }
) {
  await connectDB();
  const userObjId = toUserObjectId(userId);

  if (!isValidObjectId(fromAccountId) || !isValidObjectId(toAccountId)) {
    throw new ApiError(400, 'Please select valid source and destination accounts.');
  }
  if (String(fromAccountId) === String(toAccountId)) {
    throw new ApiError(400, 'Source and destination accounts must be different.');
  }

  if (typeof note !== 'string') {
    throw new ApiError(400, 'Note must be text.');
  }
  const trimmedNote = note.trim();
  if (trimmedNote.length > 300) {
    throw new ApiError(400, 'Note cannot exceed 300 characters.');
  }

  const parsedAmount = parseAmountToPaise(amount);
  if (!parsedAmount.ok) {
    throw new ApiError(400, parsedAmount.error);
  }

  const parsedDate = parseValidDate(transferDate || new Date().toISOString().slice(0, 10));
  if (!parsedDate.ok) {
    throw new ApiError(400, parsedDate.error);
  }

  return withAccountLocks(userId, [fromAccountId, toAccountId], async (session) => {
    const [fromLedger, toLedger] = await Promise.all([
      calculateAccountBalancePaise(userId, fromAccountId, session),
      calculateAccountBalancePaise(userId, toAccountId, session),
    ]);

    if (fromLedger.account.status !== 'active') {
      throw new ApiError(422, `Source account "${fromLedger.account.name}" is archived.`);
    }
    if (toLedger.account.status !== 'active') {
      throw new ApiError(422, `Destination account "${toLedger.account.name}" is archived.`);
    }

    if (parsedAmount.paise > fromLedger.currentBalancePaise) {
      throw new ApiError(
        422,
        `Insufficient balance in ${fromLedger.account.name}. Available: ${formatPaiseToINR(
          fromLedger.currentBalancePaise
        )}, attempted transfer: ${formatPaiseToINR(parsedAmount.paise)}.`
      );
    }

    const [created] = await Transfer.create(
      [
        {
          userId: userObjId,
          fromAccountId: fromLedger.account._id,
          toAccountId: toLedger.account._id,
          amountPaise: parsedAmount.paise,
          note: trimmedNote,
          transferDate: parsedDate.date,
        },
      ],
      sessionOpt(session)
    );

    return {
      transfer: {
        _id: String(created._id),
        fromAccountId: String(created.fromAccountId),
        fromAccountName: fromLedger.account.name,
        toAccountId: String(created.toAccountId),
        toAccountName: toLedger.account.name,
        amountPaise: created.amountPaise,
        note: created.note,
        transferDate: created.transferDate,
        createdAt: created.createdAt,
        updatedAt: created.updatedAt,
      },
      fromBalancePaise: fromLedger.currentBalancePaise - parsedAmount.paise,
      toBalancePaise: toLedger.currentBalancePaise + parsedAmount.paise,
    };
  });
}

export async function listTransfers(userId, { accountId, page = 1, limit = 20 } = {}) {
  await connectDB();
  const userObjId = toUserObjectId(userId);

  const match = { userId: userObjId };
  if (accountId && accountId !== 'all') {
    if (!isValidObjectId(accountId)) {
      throw new ApiError(400, 'Invalid account filter.');
    }
    const objId = new mongoose.Types.ObjectId(accountId);
    match.$or = [{ fromAccountId: objId }, { toAccountId: objId }];
  }

  const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 20));

  const [items, totalCount] = await Promise.all([
    Transfer.find(match)
      .sort({ transferDate: -1, createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('fromAccountId', 'name')
      .populate('toAccountId', 'name')
      .lean(),
    Transfer.countDocuments(match),
  ]);

  const transfers = items.map((tr) => ({
    _id: String(tr._id),
    fromAccountId: tr.fromAccountId ? String(tr.fromAccountId._id) : null,
    fromAccountName: tr.fromAccountId?.name || 'Unknown Account',
    toAccountId: tr.toAccountId ? String(tr.toAccountId._id) : null,
    toAccountName: tr.toAccountId?.name || 'Unknown Account',
    amountPaise: tr.amountPaise,
    note: tr.note,
    transferDate: tr.transferDate,
    createdAt: tr.createdAt,
    updatedAt: tr.updatedAt,
  }));

  return {
    transfers,
    pagination: {
      page: pageNum,
      limit: limitNum,
      totalCount,
      totalPages: Math.max(1, Math.ceil(totalCount / limitNum)),
    },
  };
}

export async function deleteTransfer(userId, id) {
  await connectDB();
  const userObjId = toUserObjectId(userId);
  if (!isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid transfer ID.');
  }

  const existing = await Transfer.findOne({ _id: id, userId: userObjId }).lean();
  if (!existing) {
    throw new ApiError(404, 'Transfer not found.');
  }

  const fromId = String(existing.fromAccountId);
  const toId = String(existing.toAccountId);

  return withAccountLocks(userId, [fromId, toId], async (session) => {
    const current = await Transfer.findOne(
      { _id: id, userId: userObjId },
      null,
      sessionOpt(session)
    ).lean();
    if (!current) {
      throw new ApiError(404, 'Transfer not found.');
    }

    const toLedger = await calculateAccountBalancePaise(userId, toId, session);
    if (toLedger.currentBalancePaise - current.amountPaise < 0) {
      throw new ApiError(
        422,
        `Cannot reverse this transfer because ${toLedger.account.name} has already spent part of these funds (balance would become ${formatPaiseToINR(
          toLedger.currentBalancePaise - current.amountPaise
        )}).`
      );
    }

    await Transfer.deleteOne({ _id: current._id, userId: userObjId }, sessionOpt(session));
    return { deleted: true, _id: id };
  });
}

export async function getDashboardSummary(userId, { accountId, startDate, endDate } = {}) {
  await connectDB();
  const userObjId = toUserObjectId(userId);

  const { accounts, collectiveBalancePaise } = await getAccountsWithBalances(userId);
  const activeAccounts = accounts.filter((a) => a.status === 'active');
  const archivedCount = accounts.length - activeAccounts.length;

  let selectedAccount = null;
  if (accountId && accountId !== 'all') {
    if (!isValidObjectId(accountId)) {
      throw new ApiError(400, 'Invalid account ID.');
    }
    selectedAccount = accounts.find((a) => a._id === accountId) || null;
    if (!selectedAccount) {
      throw new ApiError(404, 'Account not found.');
    }
  }

  const txMatch = { userId: userObjId };
  if (selectedAccount) {
    txMatch.accountId = new mongoose.Types.ObjectId(selectedAccount._id);
  } else {
    const activeIds = activeAccounts.map((a) => new mongoose.Types.ObjectId(a._id));
    txMatch.accountId = { $in: activeIds };
  }

  if (startDate || endDate) {
    txMatch.transactionDate = {};
    if (startDate) {
      const parsedStart = parseValidDate(startDate);
      if (!parsedStart.ok) throw new ApiError(400, 'Invalid start date.');
      const d = new Date(parsedStart.date);
      d.setUTCHours(0, 0, 0, 0);
      txMatch.transactionDate.$gte = d;
    }
    if (endDate) {
      const parsedEnd = parseValidDate(endDate);
      if (!parsedEnd.ok) throw new ApiError(400, 'Invalid end date.');
      const d = new Date(parsedEnd.date);
      d.setUTCHours(23, 59, 59, 999);
      txMatch.transactionDate.$lte = d;
    }
  }

  const transferMatch = { userId: userObjId };
  if (selectedAccount) {
    const selObjId = new mongoose.Types.ObjectId(selectedAccount._id);
    transferMatch.$or = [{ fromAccountId: selObjId }, { toAccountId: selObjId }];
  }

  const [aggRows, recentTxDocs, recentTransferDocs] = await Promise.all([
    Transaction.aggregate([
      { $match: txMatch },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amountPaise' },
          count: { $sum: 1 },
        },
      },
    ]),
    Transaction.find(txMatch)
      .sort({ transactionDate: -1, createdAt: -1 })
      .limit(8)
      .populate('accountId', 'name')
      .lean(),
    Transfer.find(transferMatch)
      .sort({ transferDate: -1, createdAt: -1 })
      .limit(5)
      .populate('fromAccountId', 'name')
      .populate('toAccountId', 'name')
      .lean(),
  ]);

  let totalReceivedPaise = 0;
  let totalSpentPaise = 0;
  let transactionCount = 0;
  for (const row of aggRows) {
    if (row._id === 'received') {
      totalReceivedPaise = row.total;
      transactionCount += row.count;
    } else if (row._id === 'spent') {
      totalSpentPaise = row.total;
      transactionCount += row.count;
    }
  }

  return {
    collectiveBalancePaise,
    selectedAccount,
    activeAccounts,
    archivedCount,
    summary: {
      totalBalancePaise: selectedAccount
        ? selectedAccount.currentBalancePaise
        : collectiveBalancePaise,
      totalReceivedPaise,
      totalSpentPaise,
      transactionCount,
    },
    recentTransactions: recentTxDocs.map((tx) => ({
      _id: String(tx._id),
      accountId: tx.accountId ? String(tx.accountId._id) : null,
      accountName: tx.accountId?.name || 'Unknown Account',
      type: tx.type,
      amountPaise: tx.amountPaise,
      note: tx.note,
      transactionDate: tx.transactionDate,
      createdAt: tx.createdAt,
    })),
    recentTransfers: recentTransferDocs.map((tr) => ({
      _id: String(tr._id),
      fromAccountId: tr.fromAccountId ? String(tr.fromAccountId._id) : null,
      fromAccountName: tr.fromAccountId?.name || 'Unknown Account',
      toAccountId: tr.toAccountId ? String(tr.toAccountId._id) : null,
      toAccountName: tr.toAccountId?.name || 'Unknown Account',
      amountPaise: tr.amountPaise,
      note: tr.note,
      transferDate: tr.transferDate,
      createdAt: tr.createdAt,
    })),
    supportsTransactions: supportsMongoTransactions(),
  };
}

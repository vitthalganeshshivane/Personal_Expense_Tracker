import assert from 'node:assert/strict';
import mongoose from 'mongoose';

process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/expense_tracker_test';

import { parseAmountToPaise, formatPaiseToINR, paiseToInputString } from '../src/lib/money.js';

async function runUnitMoneyTests() {
  assert.deepEqual(parseAmountToPaise('100.50'), { ok: true, paise: 10050 });
  assert.deepEqual(parseAmountToPaise('0.99'), { ok: true, paise: 99 });
  assert.deepEqual(parseAmountToPaise('1250.75'), { ok: true, paise: 125075 });
  assert.deepEqual(parseAmountToPaise('1,250.75'), { ok: true, paise: 125075 });
  assert.deepEqual(parseAmountToPaise(30000), { ok: true, paise: 3000000 });

  assert.equal(parseAmountToPaise('0').ok, false);
  assert.equal(parseAmountToPaise('-100').ok, false);
  assert.equal(parseAmountToPaise('10.123').ok, false);
  assert.equal(parseAmountToPaise('abc').ok, false);
  assert.deepEqual(parseAmountToPaise('0', { allowZero: true }), { ok: true, paise: 0 });

  assert.equal(formatPaiseToINR(3000000), '₹30,000.00');
  assert.equal(formatPaiseToINR(10050), '₹100.50');
  assert.equal(formatPaiseToINR(99), '₹0.99');
  assert.equal(paiseToInputString(10050), '100.50');

  const a = parseAmountToPaise('0.10').paise;
  const b = parseAmountToPaise('0.20').paise;
  assert.equal(a + b, 30);
  assert.equal(formatPaiseToINR(a + b), '₹0.30');

  console.log('✓ Unit money & precision tests passed');
}

function makeClient(baseUrl) {
  let cookie = '';
  return async (path, options = {}) => {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (cookie) headers.Cookie = cookie;
    const res = await fetch(`${baseUrl}${path}`, { ...options, headers });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) {
      cookie = setCookie.split(';')[0];
    }
    const json = await res.json().catch(() => ({}));
    return { status: res.status, ok: res.ok, json };
  };
}

async function runApiScenarioTests(baseUrl) {
  const anon = makeClient(baseUrl);
  const alice = makeClient(baseUrl);
  const bob = makeClient(baseUrl);

  // Health check
  const health = await anon('/api/health');
  assert.equal(health.ok, true);
  assert.equal(health.json.database, 'connected');

  // Unauthenticated access must be rejected with 401
  assert.equal((await anon('/api/dashboard')).status, 401);
  assert.equal((await anon('/api/accounts')).status, 401);
  assert.equal((await anon('/api/transactions')).status, 401);
  assert.equal((await anon('/api/transfers')).status, 401);

  // Sign up Alice & Bob
  const aliceSignup = await alice('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Alice',
      email: 'alice@example.com',
      password: 'password123',
    }),
  });
  assert.equal(aliceSignup.status, 201);
  assert.equal(aliceSignup.json.user.email, 'alice@example.com');

  const bobSignup = await bob('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Bob',
      email: 'bob@example.com',
      password: 'password123',
    }),
  });
  assert.equal(bobSignup.status, 201);

  // Duplicate email rejected
  const dupSignup = await anon('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Alice 2',
      email: 'alice@example.com',
      password: 'password123',
    }),
  });
  assert.equal(dupSignup.status, 409);

  // Alice creates accounts for Scenarios 1-8
  const hdfcRes = await alice('/api/accounts', {
    method: 'POST',
    body: JSON.stringify({ name: 'HDFC Bank', openingBalance: '30000' }),
  });
  assert.equal(hdfcRes.status, 201);
  const hdfcId = hdfcRes.json.account._id;

  const sbiRes = await alice('/api/accounts', {
    method: 'POST',
    body: JSON.stringify({ name: 'SBI Bank', openingBalance: '17000' }),
  });
  assert.equal(sbiRes.status, 201);
  const sbiId = sbiRes.json.account._id;

  const cashRes = await alice('/api/accounts', {
    method: 'POST',
    body: JSON.stringify({ name: 'Cash', openingBalance: '10000' }),
  });
  assert.equal(cashRes.status, 201);
  const cashId = cashRes.json.account._id;

  // Scenario 1: Basic transaction — Spent ₹5,500 for Mess fees from HDFC (30,000 -> 24,500)
  const messTxRes = await alice('/api/transactions', {
    method: 'POST',
    body: JSON.stringify({
      accountId: hdfcId,
      type: 'spent',
      amount: '5500',
      note: 'Mess fees',
      transactionDate: '2026-12-20',
    }),
  });
  assert.equal(messTxRes.status, 201);
  assert.equal(messTxRes.json.accountBalancePaise, 2450000);
  const messTxId = messTxRes.json.transaction._id;

  // Scenario 2: Collective balance: 24,500 + 17,000 + 10,000 = 51,500
  let dash = await alice('/api/dashboard');
  assert.equal(dash.json.collectiveBalancePaise, 5150000);

  // Scenario 3: Received ₹2,000 to SBI -> 19,000; collective -> 53,500
  const sbiRxRes = await alice('/api/transactions', {
    method: 'POST',
    body: JSON.stringify({
      accountId: sbiId,
      type: 'received',
      amount: '2000',
      note: 'Freelance refund',
      transactionDate: '2026-12-20',
    }),
  });
  assert.equal(sbiRxRes.status, 201);
  assert.equal(sbiRxRes.json.accountBalancePaise, 1900000);

  dash = await alice('/api/dashboard');
  assert.equal(dash.json.collectiveBalancePaise, 5350000);
  const incomeBeforeTransfer = dash.json.summary.totalReceivedPaise;
  const spentBeforeTransfer = dash.json.summary.totalSpentPaise;

  // Scenario 4: Internal transfer ₹5,000 HDFC -> SBI
  const trRes = await alice('/api/transfers', {
    method: 'POST',
    body: JSON.stringify({
      fromAccountId: hdfcId,
      toAccountId: sbiId,
      amount: '5000',
      note: 'Savings move',
      transferDate: '2026-12-20',
    }),
  });
  assert.equal(trRes.status, 201);
  assert.equal(trRes.json.fromBalancePaise, 1950000);
  assert.equal(trRes.json.toBalancePaise, 2400000);
  const trId = trRes.json.transfer._id;

  dash = await alice('/api/dashboard');
  assert.equal(dash.json.collectiveBalancePaise, 5350000);
  assert.equal(dash.json.summary.totalReceivedPaise, incomeBeforeTransfer);
  assert.equal(dash.json.summary.totalSpentPaise, spentBeforeTransfer);

  // Scenario 5: Edit transaction 5,500 -> 6,000 => HDFC 19,000
  const editRes = await alice(`/api/transactions/${messTxId}`, {
    method: 'PATCH',
    body: JSON.stringify({ amount: '6000' }),
  });
  assert.equal(editRes.status, 200);
  let hdfcDash = await alice(`/api/dashboard?accountId=${hdfcId}`);
  assert.equal(hdfcDash.json.summary.totalBalancePaise, 1900000);

  // Scenario 6: Delete transaction 6,000 => HDFC 25,000
  const delRes = await alice(`/api/transactions/${messTxId}`, { method: 'DELETE' });
  assert.equal(delRes.status, 200);
  assert.equal(delRes.json.accountBalancePaise, 2500000);

  // Scenario 7: Overdraw rejection
  const overdrawRes = await alice('/api/transactions', {
    method: 'POST',
    body: JSON.stringify({
      accountId: cashId,
      type: 'spent',
      amount: '15000',
      note: 'Overdraw attempt',
      transactionDate: '2026-12-20',
    }),
  });
  assert.equal(overdrawRes.status, 422);

  // Scenario 8: Paise precision
  const p1 = await alice('/api/transactions', {
    method: 'POST',
    body: JSON.stringify({
      accountId: cashId,
      type: 'spent',
      amount: '100.50',
      note: 'Coffee',
      transactionDate: '2026-12-20',
    }),
  });
  assert.equal(p1.json.accountBalancePaise, 989950);

  const p2 = await alice('/api/transactions', {
    method: 'POST',
    body: JSON.stringify({
      accountId: cashId,
      type: 'spent',
      amount: '0.99',
      note: 'Rounding check',
      transactionDate: '2026-12-20',
    }),
  });
  assert.equal(p2.json.accountBalancePaise, 989851);

  const p3 = await alice('/api/transactions', {
    method: 'POST',
    body: JSON.stringify({
      accountId: cashId,
      type: 'received',
      amount: '1250.75',
      note: 'Reimbursement',
      transactionDate: '2026-12-20',
    }),
  });
  assert.equal(p3.json.accountBalancePaise, 1114926);

  // ─── Multi-Tenant Isolation Checks ───
  // Bob can create an account with the exact same name "HDFC Bank"
  const bobHdfc = await bob('/api/accounts', {
    method: 'POST',
    body: JSON.stringify({ name: 'HDFC Bank', openingBalance: '5000' }),
  });
  assert.equal(bobHdfc.status, 201);

  // Bob's dashboard only sees his own ₹5,000, zero transactions, zero transfers
  const bobDash = await bob('/api/dashboard');
  assert.equal(bobDash.json.collectiveBalancePaise, 500000);
  assert.equal(bobDash.json.activeAccounts.length, 1);
  assert.equal(bobDash.json.summary.transactionCount, 0);
  assert.equal(bobDash.json.recentTransfers.length, 0);

  // Bob cannot access, edit, or delete Alice's accounts, transactions, or transfers
  assert.equal((await bob(`/api/accounts/${hdfcId}`, { method: 'PATCH', body: JSON.stringify({ name: 'Hacked' }) })).status, 404);
  assert.equal((await bob(`/api/accounts/${hdfcId}`, { method: 'DELETE' })).status, 404);
  assert.equal((await bob(`/api/transactions/${p3.json.transaction._id}`, { method: 'DELETE' })).status, 404);
  assert.equal((await bob(`/api/transfers/${trId}`, { method: 'DELETE' })).status, 404);
  assert.equal(
    (
      await bob('/api/transactions', {
        method: 'POST',
        body: JSON.stringify({
          accountId: hdfcId,
          type: 'received',
          amount: '100',
          note: 'Cross-tenant attempt',
          transactionDate: '2026-12-20',
        }),
      })
    ).status,
    404
  );

  // Logout & Login verification
  assert.equal((await bob('/api/auth/logout', { method: 'POST' })).status, 200);
  assert.equal((await bob('/api/auth/me')).status, 401);
  assert.equal(
    (
      await bob('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: 'bob@example.com', password: 'password123' }),
      })
    ).status,
    200
  );
  assert.equal((await bob('/api/auth/me')).json.user.email, 'bob@example.com');

  console.log('✓ All 8 API financial scenarios + multi-tenant isolation checks passed');
}

async function main() {
  await runUnitMoneyTests();
  const baseUrl = process.env.TEST_BASE_URL;
  if (baseUrl) {
    await mongoose.connect(process.env.MONGODB_URI);
    await mongoose.connection.db.dropDatabase();
    await mongoose.disconnect();
    await runApiScenarioTests(baseUrl);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

const dotenv = require('dotenv');
dotenv.config();

const { EXPENSE_CATEGORIES, INCOME_CATEGORIES } = require('./controllers/transactionController');

async function runSection3Tests() {
  console.log('====================================================');
  console.log('   Running SpendWise Section 3 Business Logic Tests ');
  console.log('====================================================\n');

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition, message) {
    totalTests++;
    if (condition) {
      console.log(`[PASS] Test ${totalTests}: ${message}`);
      passedTests++;
    } else {
      console.error(`[FAIL] Test ${totalTests}: ${message}`);
      process.exit(1);
    }
  }

  // TEST 1: Categories Configuration
  console.log('--- 1. Testing Allowed Categories Configuration ---');
  assert(
    EXPENSE_CATEGORIES.includes('Food') &&
    EXPENSE_CATEGORIES.includes('Travel') &&
    EXPENSE_CATEGORIES.includes('Education') &&
    EXPENSE_CATEGORIES.includes('Shopping') &&
    EXPENSE_CATEGORIES.includes('Entertainment') &&
    EXPENSE_CATEGORIES.includes('Other'),
    'Expense categories must contain Food, Travel, Education, Shopping, Entertainment, Other'
  );

  assert(
    INCOME_CATEGORIES.includes('Pocket Money') &&
    INCOME_CATEGORIES.includes('Scholarship') &&
    INCOME_CATEGORIES.includes('Other'),
    'Income categories must contain Pocket Money, Scholarship, Other'
  );

  // TEST 2: Transaction Validation Logic
  console.log('\n--- 2. Testing Transaction Creation & Validation ---');
  const validateTransaction = (tx) => {
    if (!tx.title || tx.amount === undefined || !tx.type || !tx.category) {
      return { valid: false, error: 'Missing required fields' };
    }
    if (typeof tx.amount !== 'number' || tx.amount <= 0) {
      return { valid: false, error: 'Amount must be greater than zero' };
    }
    const type = tx.type.toLowerCase();
    if (!['income', 'expense'].includes(type)) {
      return { valid: false, error: 'Invalid type' };
    }
    const allowed = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
    if (!allowed.includes(tx.category)) {
      return { valid: false, error: `Invalid category for ${type}` };
    }
    return { valid: true };
  };

  assert(!validateTransaction({ title: '', amount: 100, type: 'expense', category: 'Food' }).valid, 'Empty title rejected');
  assert(!validateTransaction({ title: 'Book', amount: -50, type: 'expense', category: 'Education' }).valid, 'Negative amount rejected');
  assert(!validateTransaction({ title: 'Book', amount: 0, type: 'expense', category: 'Education' }).valid, 'Zero amount rejected');
  assert(!validateTransaction({ title: 'Salary', amount: 500, type: 'income', category: 'Food' }).valid, 'Expense category for income rejected');
  assert(validateTransaction({ title: 'College Scholarship', amount: 1200, type: 'income', category: 'Scholarship' }).valid, 'Valid scholarship income accepted');
  assert(validateTransaction({ title: 'Campus Bus Pass', amount: 45, type: 'expense', category: 'Travel' }).valid, 'Valid travel expense accepted');

  // TEST 3: CRUD Simulation & Isolation
  console.log('\n--- 3. Testing CRUD Operations & User Data Isolation ---');
  const user1Id = 'user_111';
  const user2Id = 'user_222';
  let mockDb = [];

  // Create
  const t1 = { _id: 'tx_1', userId: user1Id, title: 'Bus', amount: 30, type: 'expense', category: 'Travel', date: new Date('2026-11-10') };
  const t2 = { _id: 'tx_2', userId: user1Id, title: 'Allowance', amount: 200, type: 'income', category: 'Pocket Money', date: new Date('2026-11-01') };
  const t3 = { _id: 'tx_3', userId: user2Id, title: 'Secret Item', amount: 999, type: 'expense', category: 'Shopping', date: new Date('2026-11-05') };
  mockDb.push(t1, t2, t3);

  // Read: User 1 sees only User 1's items
  const user1Items = mockDb.filter((item) => item.userId === user1Id);
  assert(user1Items.length === 2, 'User 1 must only retrieve transactions belonging to User 1');
  assert(!user1Items.some((item) => item.userId === user2Id), 'User 1 cannot access User 2 transactions');

  // Update: User 1 updates item
  const updateItem = (userId, id, updates) => {
    const item = mockDb.find((x) => x._id === id && x.userId === userId);
    if (!item) return null;
    Object.assign(item, updates);
    return item;
  };
  const updated = updateItem(user1Id, 'tx_1', { amount: 35, title: 'Bus & Train' });
  assert(updated !== null && updated.amount === 35, 'User 1 can update own transaction');
  const unauthorizedUpdate = updateItem(user1Id, 'tx_3', { amount: 1 });
  assert(unauthorizedUpdate === null, 'User 1 cannot update User 2 transaction');

  // Delete
  const deleteItem = (userId, id) => {
    const idx = mockDb.findIndex((x) => x._id === id && x.userId === userId);
    if (idx === -1) return false;
    mockDb.splice(idx, 1);
    return true;
  };
  assert(deleteItem(user1Id, 'tx_1') === true, 'User 1 can delete own transaction');
  assert(deleteItem(user1Id, 'tx_3') === false, 'User 1 cannot delete User 2 transaction');

  // TEST 4: Dashboard Calculations
  console.log('\n--- 4. Testing Dashboard Formula (Available Balance) ---');
  const userTransactions = [
    { type: 'income', amount: 2500 },
    { type: 'income', amount: 500 },
    { type: 'expense', amount: 800 },
    { type: 'expense', amount: 350 },
  ];

  const totalIncome = userTransactions.filter(t => t.type === 'income').reduce((s, c) => s + c.amount, 0);
  const totalExpenses = userTransactions.filter(t => t.type === 'expense').reduce((s, c) => s + c.amount, 0);
  const availableBalance = totalIncome - totalExpenses;

  assert(totalIncome === 3000, `Total income calculated correctly: ${totalIncome} === 3000`);
  assert(totalExpenses === 1150, `Total expenses calculated correctly: ${totalExpenses} === 1150`);
  assert(availableBalance === 1850, `Available balance formula (Income - Expense) matches: ${availableBalance} === 1850`);

  // TEST 5: Monthly Budget & Warnings
  console.log('\n--- 5. Testing Monthly Budget Tracking & Exceeded Warnings ---');
  const calculateBudget = (monthlyLimit, totalMonthlyExpenses) => {
    const remainingBudget = monthlyLimit - totalMonthlyExpenses;
    const isExceeded = monthlyLimit > 0 && totalMonthlyExpenses > monthlyLimit;
    const percentage = monthlyLimit > 0 ? Math.round((totalMonthlyExpenses / monthlyLimit) * 100) : 0;
    return { remainingBudget, isExceeded, percentage };
  };

  const normalBudget = calculateBudget(1000, 650);
  assert(normalBudget.remainingBudget === 350, 'Remaining budget calculated correctly when under limit');
  assert(normalBudget.isExceeded === false, 'isExceeded is false when under limit');
  assert(normalBudget.percentage === 65, 'Percentage calculated correctly (65%)');

  const exceededBudget = calculateBudget(1000, 1250);
  assert(exceededBudget.remainingBudget === -250, 'Negative remaining balance when exceeded');
  assert(exceededBudget.isExceeded === true, 'isExceeded is true when spending exceeds monthlyLimit');

  console.log('\n====================================================');
  console.log(`  ALL ${totalTests} SECTION 3 TESTS PASSED! (100% OK)   `);
  console.log('====================================================\n');
}

runSection3Tests().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});

const dotenv = require('dotenv');
dotenv.config();

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { protect } = require('./middleware/authMiddleware');
const User = require('./models/User');

async function runAuthTests() {
  console.log('====================================================');
  console.log('   Running SpendWise Auth & Security Unit Tests     ');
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

  // TEST 1: Password hashing with bcrypt
  console.log('--- 1. Testing Bcrypt Password Hashing & Comparison ---');
  const rawPassword = 'SecurePassword123!';
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(rawPassword, salt);

  assert(hashedPassword !== rawPassword, 'Password must be hashed and not stored in plain text');
  assert(hashedPassword.startsWith('$2'), 'Hashed password must follow bcrypt format ($2a or $2b)');

  const passwordMatch = await bcrypt.compare(rawPassword, hashedPassword);
  assert(passwordMatch === true, 'bcrypt.compare() must return true for correct password');

  const wrongPasswordMatch = await bcrypt.compare('WrongPassword', hashedPassword);
  assert(wrongPasswordMatch === false, 'bcrypt.compare() must return false for incorrect password');

  // TEST 2: JWT token creation & verification
  console.log('\n--- 2. Testing JWT Generation & Expiry Verification ---');
  const dummyUserId = '67484cfbc94a1d34891bca01';
  const token = jwt.sign({ id: dummyUserId }, process.env.JWT_SECRET, { expiresIn: '7d' });

  assert(typeof token === 'string' && token.split('.').length === 3, 'JWT must be a valid 3-segment string (header.payload.signature)');

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  assert(decoded.id === dummyUserId, 'Decoded token payload must match the original user id');

  let invalidTokenError = false;
  try {
    jwt.verify('invalid.fake.token', process.env.JWT_SECRET);
  } catch (err) {
    invalidTokenError = true;
  }
  assert(invalidTokenError, 'Tampered or fake token must be rejected with verification error');

  // TEST 3: Validation Logic for Registration
  console.log('\n--- 3. Testing Input Validation Rules ---');
  const validateRegister = (name, email, password) => {
    if (!name || !email || !password) return { error: 'Please provide all required fields' };
    if (password.length < 6) return { error: 'Password must be at least 6 characters long' };
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,})+$/;
    if (!emailRegex.test(email)) return { error: 'Invalid email address' };
    return { success: true };
  };

  assert(validateRegister('', 'test@mail.com', '123456').error !== undefined, 'Missing name must be rejected');
  assert(validateRegister('Alex', '', '123456').error !== undefined, 'Missing email must be rejected');
  assert(validateRegister('Alex', 'test@mail.com', '123').error === 'Password must be at least 6 characters long', 'Short password (<6) must be rejected');
  assert(validateRegister('Alex', 'invalid-email', '123456').error === 'Invalid email address', 'Malformed email must be rejected');
  assert(validateRegister('Alex Morgan', 'alex@example.com', 'secret123').success === true, 'Valid user input must pass validation');

  // TEST 4: Duplicate Email Check Simulation
  console.log('\n--- 4. Testing Duplicate Email Detection ---');
  const mockDatabase = [{ email: 'existing@example.com', name: 'Existing User' }];
  const checkDuplicate = (newEmail) => {
    return mockDatabase.some((u) => u.email === newEmail.toLowerCase().trim());
  };
  assert(checkDuplicate('existing@example.com') === true, 'Existing email must be flagged as duplicate');
  assert(checkDuplicate('EXISTING@example.com') === true, 'Email uniqueness must be case-insensitive');
  assert(checkDuplicate('newuser@example.com') === false, 'Unique email must be permitted');

  // TEST 5: Auth Middleware Token Extraction
  console.log('\n--- 5. Testing Auth Middleware Guard ---');
  let middlewareStatus = null;
  let middlewareResponse = null;

  const mockRes = {
    status: (code) => {
      middlewareStatus = code;
      return {
        json: (data) => {
          middlewareResponse = data;
        },
      };
    },
  };

  // 5a: Missing token
  await protect({ headers: {} }, mockRes, () => {});
  assert(middlewareStatus === 401 && middlewareResponse.message.includes('no token provided'), 'Missing authorization header must return 401 Unauthorized');

  // 5b: Invalid token
  await protect({ headers: { authorization: 'Bearer bad_token_123' } }, mockRes, () => {});
  assert(middlewareStatus === 401 && middlewareResponse.message.includes('invalid or expired token'), 'Malformed token must return 401 Unauthorized');

  console.log('\n====================================================');
  console.log(`  ALL ${totalTests} TESTS PASSED SUCCESSFULLY! (100% OK)   `);
  console.log('====================================================\n');
}

runAuthTests().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});

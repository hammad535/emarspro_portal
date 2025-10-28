const bcrypt = require('bcrypt');

const plainTextPassword = 'admin123';  // no space, correct casing
const storedHash = '$2b$10$kHr7A8rCBtL7vQGZebDfi.1Vg6xmTmKWT08QPEnHk.U/J94kfiM/q'; // paste from DB

bcrypt.compare(plainTextPassword, storedHash).then(result => {
  console.log('✅ Do they match?', result);
});

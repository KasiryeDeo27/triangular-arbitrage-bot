const fs = require('fs');
const path = require('path');

const RULES_FILE = path.join(__dirname, 'Rules.txt');

try {
  const raw = fs.readFileSync(RULES_FILE, 'utf8');
  const rules = raw
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0);

  if (rules.length === 0) {
    console.log('⚠️ No rules found in Rules.txt.');
  } else {
    console.log(`✅ Loaded ${rules.length} rules from Rules.txt:\n`);
    rules.forEach((rule, idx) => {
      console.log(`${String(idx + 1).padStart(2, '0')}. ${rule}`);
    });
  }
} catch (err) {
  console.error('❌ Error reading Rules.txt:', err.message);
}

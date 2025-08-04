// rules.js
const fs = require('fs');
const path = require('path');

function loadRules() {
  const raw = fs.readFileSync(path.join(__dirname, 'rules.txt'), 'utf8');
  const RULES = {};

  raw.split('\n').forEach(line => {
    if (!line.includes(':')) return; // skip invalid lines
    const [key, value] = line.split(':');
    const k = key.trim();
    const v = value.trim();

    if (v.includes(',')) {
      RULES[k] = v.split(',').map(s => s.trim());
    } else if (!isNaN(v)) {
      RULES[k] = parseFloat(v);
    } else {
      RULES[k] = v;
    }
  });

  return RULES;
}

module.exports = loadRules();

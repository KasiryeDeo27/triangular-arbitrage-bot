const axios = require('axios');
const fs = require('fs');

async function fetchExchangeInfo() {
  const url = 'https://api.binance.com/api/v3/exchangeInfo';
  const res = await axios.get(url);
  return res.data.symbols.filter(s => s.status === 'TRADING' && s.isSpotTradingAllowed);
}

// Helper to get symbol direction
function getDirection(symbolsMap, from, to) {
  if (symbolsMap[`${from}${to}`]) return { symbol: `${from}${to}`, direction: 'forward' };
  if (symbolsMap[`${to}${from}`]) return { symbol: `${to}${from}`, direction: 'inverse' };
  return null;
}

function findTriangles(symbols) {
  const symbolsMap = {};
  const baseToQuote = {};
  const assetSet = new Set();

  symbols.forEach(({ symbol, baseAsset, quoteAsset }) => {
    symbolsMap[symbol] = true;
    assetSet.add(baseAsset);
    assetSet.add(quoteAsset);

    if (!baseToQuote[baseAsset]) baseToQuote[baseAsset] = new Set();
    baseToQuote[baseAsset].add(quoteAsset);

    if (!baseToQuote[quoteAsset]) baseToQuote[quoteAsset] = new Set();
    baseToQuote[quoteAsset].add(baseAsset);
  });

  const assets = Array.from(assetSet);
  const triangles = [];

  for (const A of assets) {
    for (const B of baseToQuote[A] || []) {
      if (B === A) continue;

      for (const C of baseToQuote[B] || []) {
        if (C === A || C === B) continue;

        // A → B → C → A
        const step1 = getDirection(symbolsMap, A, B);
        const step2 = getDirection(symbolsMap, B, C);
        const step3 = getDirection(symbolsMap, C, A);

        if (step1 && step2 && step3) {
          triangles.push({
            stepA: step1.symbol,
            dirA: step1.direction,
            stepB: step2.symbol,
            dirB: step2.direction,
            stepC: step3.symbol,
            dirC: step3.direction,
          });
        }
      }
    }
  }

  return triangles;
}

async function main() {
  try {
    console.log("Fetching Binance exchange info...");
    const symbols = await fetchExchangeInfo();
    console.log(`Fetched ${symbols.length} trading symbols`);

    console.log("Generating triangular arbitrage paths...");
    const triangles = findTriangles(symbols);
    console.log(`✅ Found ${triangles.length} triangle paths`);

    fs.writeFileSync('triangles.json', JSON.stringify(triangles, null, 2));
    console.log("✅ Saved to triangles.json");
  } catch (err) {
    console.error("❌ Error:", err.message);
  }
}

main();

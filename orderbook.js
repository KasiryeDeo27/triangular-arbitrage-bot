// orderbook.js
const WebSocket = require('ws');

const orderBooks = {}; // { symbol: { bids: [], asks: [] } }

function subscribeDepthStreams(symbols) {
  const streams = symbols.map(s => `${s.toLowerCase()}@depth5@100ms`).join('/');
  const ws = new WebSocket(`wss://stream.binance.com:9443/stream?streams=${streams}`);

  ws.on('message', (msg) => {
    const parsed = JSON.parse(msg);
    const symbol = parsed.stream.split('@')[0].toUpperCase();
    const { bids, asks } = parsed.data;

    orderBooks[symbol] = {
      bids: bids.map(([price, qty]) => [parseFloat(price), parseFloat(qty)]),
      asks: asks.map(([price, qty]) => [parseFloat(price), parseFloat(qty)])
    };
  });

  ws.on('error', (err) => console.error('WebSocket error:', err));
  ws.on('close', () => console.log('WebSocket closed'));
}

// Simulate market order with slippage
function simulateExecution(symbol, direction, amount) {
  const ob = orderBooks[symbol];
  if (!ob) return { success: false, reason: 'Missing order book' };

  const side = direction === 'buy' ? ob.asks : ob.bids;
  let remaining = amount;
  let filled = 0;
  let cost = 0;

  for (let [price, qty] of side) {
    const volume = direction === 'buy' ? price * qty : qty;
    const toTake = Math.min(volume, remaining);

    if (direction === 'buy') {
      filled += toTake / price;
      cost += toTake;
    } else {
      filled += toTake;
      cost += toTake * price;
    }

    remaining -= toTake;
    if (remaining <= 0) break;
  }

  if (remaining > 0) return { success: false, reason: 'Insufficient liquidity' };

  const avgPrice = direction === 'buy' ? cost / filled : cost / filled;
  return { success: true, filled, avgPrice };
}

module.exports = {
  subscribeDepthStreams,
  simulateExecution,
  orderBooks
};

const FEE = 0.001; // 0.1%

function getPrice(orderBook, direction) {
  if (!orderBook) return null;
  if (direction === 'forward') {
    const ask = orderBook.asks?.[0];
    return ask ? { price: ask[0], volume: ask[1] } : null;
  } else {
    const bid = orderBook.bids?.[0];
    return bid ? { price: bid[0], volume: bid[1] } : null;
  }
}

function calculateArbitrage(triangle, orderBooks) {
  const { stepA, stepB, stepC, dirA, dirB, dirC } = triangle;

  const A = getPrice(orderBooks[stepA], dirA);
  const B = getPrice(orderBooks[stepB], dirB);
  const C = getPrice(orderBooks[stepC], dirC);

  if (!A || !B || !C) return null;

  let rate = 1;
  rate = dirA === 'forward' ? rate / A.price : rate * A.price;
  rate *= (1 - FEE);

  rate = dirB === 'forward' ? rate / B.price : rate * B.price;
  rate *= (1 - FEE);

  rate = dirC === 'forward' ? rate / C.price : rate * C.price;
  rate *= (1 - FEE);

  const netProfit = ((rate - 1) * 100);
  const minVol = Math.min(A.volume, B.volume, C.volume);

  return {
    stepA: stepA.replace(/[^A-Z]/g, ''),
    stepB: stepB.replace(/[^A-Z]/g, ''),
    stepC: stepC.replace(/[^A-Z]/g, ''),
    symbolA: `${stepA} (${A.price.toFixed(8)})`,
    symbolB: `${stepB} (${B.price.toFixed(8)})`,
    symbolC: `${stepC} (${C.price.toFixed(8)})`,
    rate: rate.toFixed(6),
    netProfit: netProfit.toFixed(4),
    volume: minVol.toFixed(4)
  };
}

module.exports = { calculateArbitrage };

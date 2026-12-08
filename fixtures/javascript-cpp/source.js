const readline = require('node:readline');
function shippingFee(total) { return total >= 100 ? 0 : 15; }
const lines = readline.createInterface({ input: process.stdin });
lines.on('line', line => console.log(shippingFee(Number(line))));

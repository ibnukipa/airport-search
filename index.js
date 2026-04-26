import Fuse from 'fuse.js';
import airports from './airports.json' with { type: 'json' };

const fuse = new Fuse(airports, {
  keys: [
    { name: 'iata',    weight: 3 },   // exact codes win
    { name: 'icao',    weight: 3 },
    { name: 'aliases', weight: 3 },   // "Bali", "Bombay", "München"
    { name: 'city',    weight: 2 },   // "Tokyo", "Manama"
    { name: 'name',    weight: 1 },   // full airport name
    { name: 'country', weight: 1 },
    { name: 'region',  weight: 1 },   // "Hawaii", "Ontario", "Florida"
  ],
  threshold: 0.2,
  ignoreLocation: true,
  includeScore: true,
  minMatchCharLength: 2,
});

function search(query, limit = 10) {
  const results = fuse.search(query);

  return results
    .sort((a, b) => {
      // "Florida" return Miami instead of La Florida in Chile.
      // only treat results as tied if they're VERY close.
      if (Math.abs(a.score - b.score) < 0.005) {
        return b.item.paxMillions - a.item.paxMillions;
      }
      return a.score - b.score;
    })
    .slice(0, limit)
    .map(r => r.item);
}

// console.log(search('Bali'));      // → DPS
// console.log(search('Hawaii'));    // → HNL, OGG, KOA, LIH, ITO
// console.log(search('Londn'));     // → LHR, LGW, ...
// console.log(search('東京'));      // → HND, NRT
// console.log(search('Manama'));    // → BAH
// console.log(search('Florida'));  // → MIA, FLL, TPA, MCO, JAX
// console.log(search('Sao Paulo')); // → GRU, CGH, VCP, SSA, CNF
// console.log(search('TUL'));

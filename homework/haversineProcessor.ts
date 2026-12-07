import { ReferenceHaversine } from "./haversine.js";
import { parse } from "./jsonParser.js"

interface Pair {
    x0: number,
    y0: number,
    x1: number,
    y1: number
}

const filename = process.argv[2];

if (!filename) {
    console.error("Usage: node dist/main.js <filename>");
    process.exit(1);
}

console.time("Data loading")
const data = await parse(filename);
console.timeLog("Data loading")
console.log(`Loaded ${data.pairs.length} pairs`)

console.time("Manual for")
let acc = 0
for (const pair of data.pairs) {
    acc += ReferenceHaversine(pair.x0, pair.y0, pair.x1, pair.y1);
}
const avg = acc / data.pairs.length;
console.timeLog("Manual for")
console.log("\"For\" method - avg distance:", avg)

console.time("Reducer")
const avg2 = data.pairs
    .map((pair: Pair) => ReferenceHaversine(pair.x0, pair.y0, pair.x1, pair.y1))
    .reduce((acc: number, current: number) => acc + current, 0) / data.pairs.length
console.timeLog("Reducer")
console.log("Accumulator method - avg distance:", avg2)

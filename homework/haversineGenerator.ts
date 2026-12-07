import { createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { ReferenceHaversine } from "./haversine.js";

function randomFloat(min: number, max: number): number {
    return min + Math.random() * (max - min);
}

let totalDistance = 0;
async function* generatePairs(pairs: number): AsyncGenerator<string> {
    yield '{"pairs":[\n';
    for (let i = 0; i < pairs; i++) {
        const pair = {
            x0: randomFloat(-180, 180),
            y0: randomFloat(-90, 90),
            x1: randomFloat(-180, 180),
            y1: randomFloat(-90, 90),
        };
        totalDistance += ReferenceHaversine(pair.x0, pair.y0, pair.x1, pair.y1);
        yield (i === 0 ? "" : ",\n") + JSON.stringify(pair);
    }
    yield '\n]}\n';
}

const count = Number(process.argv[2]);

if (!Number.isSafeInteger(count) || count <= 0) {
    console.error("Usage: node dist/haversineGenerator.js <positive integer pair count>");
    process.exit(1);
}

// Pipeline handles backpressure and propagates file-write errors.
await pipeline(generatePairs(count), createWriteStream("data/pairs.json", { encoding: "utf8" }));
const avgDistance = totalDistance / count;
console.log("Avg distance: ", avgDistance);

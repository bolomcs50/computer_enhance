import { createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";

function randomFloat(min: number, max: number): number {
    return min + Math.random() * (max - min);
}

const Square = (a: number) => {
    return a * a;
}

const RadiansFromDegrees = (degrees: number) => {
    const Result = 0.01745329251994329577 * degrees;
    return Result;
}

const earthRadius = 6372.8;
const ReferenceHaversine = (x0: number, y0: number, x1: number, y1: number) => {
    let lat1 = y0;
    let lat2 = y1;
    let lon1 = x0;
    let lon2 = x1;

    const dLat = RadiansFromDegrees(lat2 - lat1);
    const dLon = RadiansFromDegrees(lon2 - lon1);
    lat1 = RadiansFromDegrees(lat1);
    lat2 = RadiansFromDegrees(lat2);
    const a = Square(Math.sin(dLat / 2.0)) + Math.cos(lat1) * Math.cos(lat2) * Square(Math.sin(dLon / 2));
    const c = 2.0 * Math.asin(Math.sqrt(a))
    const result = earthRadius * c;
    return result;
}

const count = 10_000_000;
let totalDistance = 0;
async function* generatePairs(): AsyncGenerator<string> {
    yield '{"pairs":[\n';
    for (let i = 0; i < count; i++) {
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

// Pipeline handles backpressure and propagates file-write errors.
await pipeline(generatePairs(), createWriteStream("pairs.json", { encoding: "utf8" }));
const avgDistance = totalDistance / count;
console.log("Avg distance: ", avgDistance);

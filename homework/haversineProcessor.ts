import { ReferenceHaversine } from "./haversine.js";
import { parse } from "./jsonParser.js"
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

interface Pair {
    x0: number,
    y0: number,
    x1: number,
    y1: number
}

// This file runs from dist/ after compilation.
const addon = require("../build/Release/perfAddon.node") as {
    getOSTimerFreq(): number;
    readOSTimer(): number;
    readCPUTimer(): number;
    estimateCPUFreq(millis: number): number;
};

const logTimeElapsed = (name: string, total: number, partial: number): void => {
    console.log(`${name}: ${partial} (${(100 * partial / total).toFixed(1)}%)`);
}

let CPUStart = addon.readCPUTimer();
const filename = process.argv[2];
if (!filename) {
    console.error("Usage: node dist/main.js <filename>");
    process.exit(1);
}
let CPUEnd = addon.readCPUTimer();
const setupTime = Number(CPUEnd - CPUStart);

CPUStart = addon.readCPUTimer();
const data = await parse(filename);
CPUEnd = addon.readCPUTimer();
const parseTime = Number(CPUEnd - CPUStart);

CPUStart = addon.readCPUTimer();
let acc = 0
for (const pair of data.pairs) {
    acc += ReferenceHaversine(pair.x0, pair.y0, pair.x1, pair.y1);
}
const avg = acc / data.pairs.length;
CPUEnd = addon.readCPUTimer();
const calc1Time = Number(CPUEnd - CPUStart);


CPUStart = addon.readCPUTimer();
const avg2 = data.pairs
    .map((pair: Pair) => ReferenceHaversine(pair.x0, pair.y0, pair.x1, pair.y1))
    .reduce((acc: number, current: number) => acc + current, 0) / data.pairs.length
CPUEnd = addon.readCPUTimer();
const calc2Time = Number(CPUEnd - CPUStart);

const total = Number(setupTime + parseTime + calc1Time + calc2Time);
const CPUFreq = Number(addon.estimateCPUFreq(100));
console.log(`Total time ${(1000 * total / CPUFreq).toFixed(2)}ms (CPU freq ${CPUFreq})`);
logTimeElapsed("Setup", total, setupTime);
logTimeElapsed("Parse", total, parseTime);
logTimeElapsed("Calculation (For)", total, calc1Time);
logTimeElapsed("Calculation (Reducer)", total, calc2Time);

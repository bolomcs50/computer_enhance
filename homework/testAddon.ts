import assert from "node:assert/strict";
import { read } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

// This file runs from dist/ after compilation.
const addon = require("../build/Release/perfAddon.node") as {
    answer(): number;
    getOSTimerFreq(): number;
    readOSTimer(): number;
    readCPUTimer(): number;
    estimateCPUFreq(millis: number): number;
};

const timeReadCPUTimerNTimes = (n: number) => {
    const start = addon.readCPUTimer()
    for (let i = 0; i < n; i += 1) {
        addon.readCPUTimer();
    }
    const end = addon.readCPUTimer();

    return end - start;
}

const readBatchSize: number = 100_000;
for (let i = 0; i < 20; i += 1){
    const cycles = timeReadCPUTimerNTimes(readBatchSize)
    console.log(`Batch of ${readBatchSize} took ${cycles} invariant cycles. Average iCycles per read: ${Number(cycles)/readBatchSize}`);
    console.log(`Estimate CPU frequency (IPS) ${addon.estimateCPUFreq(100)}`)
}



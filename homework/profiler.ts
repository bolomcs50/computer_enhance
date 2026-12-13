import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

// This file runs from dist/ after compilation.
const addon = require("../build/Debug/perfAddon.node") as {
    // getOSTimerFreq(): number;
    // readOSTimer(): number;
    readCPUTimer(): bigint;
    estimateCPUFreq(millis: number): bigint;
};


const timings = new Map<string, bigint>();
let CPUStartTime = 0n;

export function time(name: string): Disposable {
    const start = addon.readCPUTimer();

    return {
        [Symbol.dispose]() {
            const elapsed = addon.readCPUTimer() - start;
            timings.set(name, (timings.get(name) ?? 0n) + elapsed);
        },
    };
}

export const startTiming = () => { CPUStartTime = addon.readCPUTimer(); }

export const endTiming = () => {
    const totalTicks = addon.readCPUTimer() - CPUStartTime;
    if (!CPUStartTime) {
        console.error("Error: Timer not started");
        return;
    }
    const estimatedCPUFreq = addon.estimateCPUFreq(1000);
    console.log(`Total time: ${1000n*totalTicks/estimatedCPUFreq} ms, at ${estimatedCPUFreq} Hz`)
    let nameWidth = 0;
    let ticksWidth = 0;
    for (const [name, ticks] of timings) {
        nameWidth = Math.max(nameWidth, name.length);
        ticksWidth = Math.max(ticksWidth, ticks.toString().length);
    }
    for (const [block, ticks] of timings) {
        const percentage = totalTicks === 0n ? 0 : Number(1000n * ticks / totalTicks) / 10;
        console.log(`${block.padEnd(nameWidth)}  ${ticks.toString().padStart(ticksWidth)}  (${percentage.toFixed(1).padStart(5)}%)`);
    }
}

import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

// This file runs from dist/ after compilation.
const addon = require("../build/Release/perfAddon.node") as {
    // getOSTimerFreq(): number;
    // readOSTimer(): number;
    readCPUTimer(): bigint;
    estimateCPUFreq(millis: number): bigint;
};

type ProfileAnchor = {
    TSCElapsed: bigint;
    TSCElapsedChildren: bigint;
    hitCount: bigint;
    depth: number;
}

type Profiler = {
    startTSC: bigint;
    endTSC: bigint;

    anchors: Map<string, ProfileAnchor>;
}

// const timings = new Map<string, bigint>();
let profiler: Profiler = { startTSC: 0n, endTSC: 0n, anchors: new Map<string, ProfileAnchor>() };
let activeParent: string | undefined = undefined;
let runningDepth: number = 0;

export function time(name: string): Disposable {
    let disposed = false;
    if (activeParent) runningDepth +=1;
    const previousActiveParent = activeParent;
    activeParent = name;

    let existing = profiler.anchors.get(name) ?? { TSCElapsed: 0n, TSCElapsedChildren: 0n, hitCount: 0n, depth: runningDepth };
    profiler.anchors.set(name, {
        TSCElapsed: existing.TSCElapsed,
        TSCElapsedChildren: existing.TSCElapsedChildren,
        hitCount: existing.hitCount + 1n,
        depth: existing.depth
    })

    const start = addon.readCPUTimer();

    return {
        [Symbol.dispose]() {
            const elapsed = addon.readCPUTimer() - start;
            if (disposed) return;
            disposed = true;
            const base = profiler.anchors.get(name)!;
            profiler.anchors.set(name, {
                ...base,
                TSCElapsed: base.TSCElapsed + elapsed,
            })

            if (previousActiveParent) {
                const parent = profiler.anchors.get(previousActiveParent)!;
                profiler.anchors.set(previousActiveParent, {
                    ...parent,
                    TSCElapsed: parent.TSCElapsed - elapsed,
                    TSCElapsedChildren: parent.TSCElapsedChildren + elapsed,
                })
                runningDepth -= 1;
            }
            activeParent = previousActiveParent;
        },
    };
}

export const startTiming = () => { profiler.startTSC = addon.readCPUTimer(); }

export const endTiming = () => {
    profiler.endTSC = addon.readCPUTimer()
    console.log();
    if (!profiler.startTSC) {
        console.error("Error: Timer not started");
        return;
    }
    const totalTicks = profiler.endTSC - profiler.startTSC;
    const estimatedCPUFreq = addon.estimateCPUFreq(1000);
    console.log(`Total time: ${1000n * totalTicks / estimatedCPUFreq} ms, at ${estimatedCPUFreq} Hz`)
    let accountedTicks = 0n;
    for (const [key, anchor] of profiler.anchors) {
        console.log(`${"  ".repeat(anchor.depth)}${key} (${anchor.hitCount}):\t\t${anchor.TSCElapsed} cycles (${(100 * Number(anchor.TSCElapsed) / Number(totalTicks)).toFixed(1)}%), ${anchor.TSCElapsedChildren} in children`);
        accountedTicks += anchor.TSCElapsed;
    }
    const unaccountedTicks = totalTicks-accountedTicks;
    console.log(`Unaccounted ticks: ${unaccountedTicks} (${(100 * Number(unaccountedTicks)/Number(totalTicks)).toFixed(1)}%)`)
}

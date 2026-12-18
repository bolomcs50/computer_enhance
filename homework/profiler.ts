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
}

type Profiler = {
    startTSC: bigint;
    endTSC: bigint;

    anchors: Map<string, ProfileAnchor>;
}

// const timings = new Map<string, bigint>();
let profiler: Profiler = { startTSC: 0n, endTSC: 0n, anchors: new Map<string, ProfileAnchor>() };
let activeParent: string | undefined = undefined;

export function time(name: string): Disposable {
    let disposed = false;
    const previousActiveParent = activeParent;
    activeParent = name;

    let existing = profiler.anchors.get(name) ?? { TSCElapsed: 0n, TSCElapsedChildren: 0n, hitCount: 0n };
    profiler.anchors.set(name, {
        TSCElapsed: existing.TSCElapsed,
        TSCElapsedChildren: existing.TSCElapsedChildren,
        hitCount: existing.hitCount + 1n
    })

    const start = addon.readCPUTimer();

    return {
        [Symbol.dispose]() {
            const elapsed = addon.readCPUTimer() - start;
            if (disposed) return;
            disposed = true;
            const base = profiler.anchors.get(name)!;
            profiler.anchors.set(name, {
                TSCElapsed: base.TSCElapsed + elapsed,
                TSCElapsedChildren: base.TSCElapsedChildren,
                hitCount: base.hitCount
            })

            if (previousActiveParent) {
                const parent = profiler.anchors.get(previousActiveParent)!;
                profiler.anchors.set(previousActiveParent, {
                    TSCElapsed: parent.TSCElapsed + elapsed,
                    TSCElapsedChildren: parent.TSCElapsedChildren + elapsed,
                    hitCount: parent.hitCount
                })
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
    for (const [key, anchor] of profiler.anchors) {
        console.log(`${key} (${anchor.hitCount}):\t\t${anchor.TSCElapsed} cycles (${Number(100n * anchor.TSCElapsed / totalTicks).toFixed(1)}%), ${anchor.TSCElapsedChildren} in children`);
    }
}

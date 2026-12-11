import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

// This file runs from dist/ after compilation.
const addon = require("../build/Release/perfAddon.node") as {
    answer(): number;
    getOSTimerFreq(): number;
    readOSTimer(): number;
    readCPUTimer(): number;
};

console.log(`OS Freq: ${addon.getOSTimerFreq()}`);
console.log(`OS Timer: ${addon.readOSTimer()}`);
console.log(`CPU Timer: ${addon.readCPUTimer()}`);

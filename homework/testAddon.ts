import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

// This file runs from dist/ after compilation.
const addon = require("../build/Release/perfAddon.node") as {
    answer(): number;
};

const result = addon.answer();
assert.equal(result, 42);
console.log(`Addon test passed: answer() returned ${result}`);

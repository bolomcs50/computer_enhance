import { time, endTiming, startTiming } from "../profiler.js";


// Yeah, I know this breaks on non-integers or negatives
const factorial = (n: number): number => {
    using t = time(factorial.name);

    if (n <= 2) return n;
    return n * factorial (n-1);
}

const main = (n: number) => {
    using timeChecks = time(main.name);

    const f = factorial(num);
    console.log(`Factorial of ${num} is ${f}`);
}


startTiming();
const num = Number(process.argv[2]);
if (!num) {
    console.error("Usage: node dist/factorial.js <number>");
    process.exit(1);
}
main(num);
endTiming();

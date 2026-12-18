import { time, endTiming, startTiming } from "../profiler.js";


// Yeah, I know this breaks on non-integers or negatives
const factorial = (n: number): number => {
    using t = time(factorial.name);

    if (n <= 2) return n;
    return n * factorial (n-1);
}

const print = (n: number, f: number) => {
    using t = time(print.name);

    console.log(`Factorial of ${n} is ${f}`);
}

const main = (n: number) => {
    using t = time(main.name);
    
    print(num, factorial(num));
}


const num = Number(process.argv[2]);
if (!num) {
    console.error("Usage: node dist/factorial.js <number>");
    process.exit(1);
}

startTiming();
main(num);
endTiming();

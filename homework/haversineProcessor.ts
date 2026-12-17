import { time, endTiming, startTiming } from "./profiler.js";
import { ReferenceHaversine } from "./haversine.js";
import { parse } from "./jsonParser.js"


interface Pair {
    x0: number,
    y0: number,
    x1: number,
    y1: number
}

const checkFile = (filename?: string) => {
    using t = time(checkFile.name);
    if (!filename) {
        console.error("Usage: node dist/main.js <filename>");
        process.exit(1);
    }
}

const calcAvgFor = (data: any): number => {
    using t = time(calcAvgFor.name);

    let acc = 0
    for (const pair of data.pairs) {
        acc += ReferenceHaversine(pair.x0, pair.y0, pair.x1, pair.y1);
    }
    using t2 = time("div");
    return acc / data.pairs.length;
}

const calcAvgReducer = (data: any): number => {
    using t = time(calcAvgReducer.name);

    return data.pairs
        .map((pair: Pair) => ReferenceHaversine(pair.x0, pair.y0, pair.x1, pair.y1))
        .reduce((acc: number, current: number) => acc + current, 0) / data.pairs.length
}

startTiming();

checkFile(process.argv[2]);
const data = await parse(process.argv[2]!);
const avg = calcAvgFor(data);
const avg2 = calcAvgReducer(data)

endTiming();
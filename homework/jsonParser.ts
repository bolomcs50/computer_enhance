import { assert } from "node:console";
import { readFile } from "node:fs/promises";
import { time } from "./profiler.js";

const DEBUG = process.env.DEBUG;

function debug(...args: unknown[]): void {
    if (DEBUG) {
        console.log("[parser]", ...args);
    }
}

let i = 0;
let text = "";

const parseString = (): string => {
    debug("Parse string from ", text.slice(i))
    let name = "";
    while (text[i] != "\"") i += 1;
    i += 1
    while (text[i] != "\"") {
        name += text[i];
        i += 1;
    }
    i += 1;
    debug("Parsed", name)
    return name
}

const parseNumber = (): number => {
    debug("Parse number from ", text.slice(i))
    let token: string = "";
    while (!" \n,}]".includes(text[i]!)) {
        token += text[i];
        i += 1;
    }
    return Number(token)
}

const parseMap = () => {
    debug("Parse map from ", text.slice(i))
    let pairs = [];
    do {
        const name = parseString()
        const value = parseValue()
        pairs.push([name, value])
    } while (text[i] == ",")

    return Object.fromEntries(pairs);
}

const parseArray = () => {
    debug("Parse array from:", text.slice(i))
    // let arr = "";
    let increment = 0;
    while (text[i + increment] != "[") increment += 1;
    increment += 1;
    const first = i + increment;
    let open = 1;
    while (text[i + increment] != "]" || open > 1) {
        // arr += text[i + increment];
        if (text[i + increment] == "[") open += 1
        else if (text[i + increment] == "]") open -= 1
        increment += 1;
    }
    const last = i + increment;
    // debug("Parsed", arr)
    let values = [];
    i = first;
    do {
        values.push(parseValue())
        i += 1
    } while (i < last)
    return values

}

const parseValue = (): any => {
    while (" :\n".includes(text[i]!) && i < text.length) i += 1;
    if (text[i] == "{") {
        return parseMap()
    } else if ("-1234567890".includes(text[i]!)) {
        return parseNumber();
    } else if (text[i] == "[") {
        return parseArray();
    } else if (text[i] == ",") {
        i += 1;
        return parseValue();
    } else {
        // Yeah IDC about bools, nulls etc.
        console.warn("Unknown char:", text.slice(i))
    }
}

export const parse = async (file: string) => {
    using t = time(parse.name);
    text = (await readFile(file, "utf8")).replaceAll("\n", "").replaceAll(" ", "") // This deletes all whitespaces and \n, not cool
    assert(text[0] == "{");
    const content = parseValue();
    debug(content)
    return content;
}

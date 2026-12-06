const Square = (a: number) => {
    return a * a;
}

const RadiansFromDegrees = (degrees: number) => {
    const Result = 0.01745329251994329577 * degrees;
    return Result;
}

const earthRadius = 6372.8;
export const ReferenceHaversine = (x0: number, y0: number, x1: number, y1: number) => {
    let lat1 = y0;
    let lat2 = y1;
    let lon1 = x0;
    let lon2 = x1;

    const dLat = RadiansFromDegrees(lat2 - lat1);
    const dLon = RadiansFromDegrees(lon2 - lon1);
    lat1 = RadiansFromDegrees(lat1);
    lat2 = RadiansFromDegrees(lat2);
    const a = Square(Math.sin(dLat / 2.0)) + Math.cos(lat1) * Math.cos(lat2) * Square(Math.sin(dLon / 2));
    const c = 2.0 * Math.asin(Math.sqrt(a))
    const result = earthRadius * c;
    return result;
}
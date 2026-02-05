import { redis } from '../app.js'

export const GetCachedData = (key) => async (req, res, next) => {
    let Product = await redis.get(key);
    if (Product) {
        return res.status(200).json({
            Product: JSON.parse(Product)
        })
    }
    next();
}

export const rateLimiter = (limit, timer) => async (req, res, next) => {
    const clientIp = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
    const key = `${clientIp}:requestCount`;
    console.log(key);
    const requestCount = await redis.incr(key);
    // for the first time when we hit that endpoint , then after we add the TTL on that like this request count going to expire in 60 sec
    if (requestCount == 1) {
        await redis.expire(key, timer);
    }
    const TimeRemaning = await redis.ttl(key);
    if (requestCount > limit) {
        return res.status(429).json({
            message: `too many request Try after ${TimeRemaning}`
        })
    }
    req.timeRemaining = TimeRemaning
    next();
}

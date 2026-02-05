import express from 'express';
import { Getproducts, ProductDetail } from './api/products.js';
import Redis from 'ioredis';
import { GetCachedData, rateLimiter } from './middleware/redis.js';
const app = express();
const port = 3000;

// creating new instance of redis db
export const redis = new Redis({
    host: "redis-16942.c1.ap-southeast-1-1.ec2.cloud.redislabs.com",
    port: 16942,
    password: 'JX2hAzAV3aiupqeotLMrqqQt1jSOKgt3',
})

redis.on('connect', () => {
    console.log('Redis Connected')
})

app.get('/', rateLimiter(10, 60), async (req, res) => {

    res.send(`hello world ${req.timeRemaining}`);


});

app.get('/products', GetCachedData('Products'), async (req, res) => {
    const Products = await Getproducts();
    await redis.set('Products', JSON.stringify(Products));
    // to add TTL await redis.setex('Products', 20 ,JSON.stringify(Products));
    console.log(Products);
    res.status(200).json({
        products: Products
    });

})

app.get('/product/:id', GetCachedData((req) => `Product:${req.params.id}`), async (req, res) => {
    const id = req.params.id;
    const key = `Product:${id}`
    const Product = await ProductDetail(id);
    await redis.setex(key, 60, JSON.stringify(Product));

    res.status(200).json({
        Product: Product
    })
})

app.get('/order/:id', async (req, res) => {
    const id = req.params.id;
    const key = `Product:${id}`;

    // we have to mutation in Database
    // we have to change in Product stock
    await redis.del(key);
})


app.listen(port, () => {
    console.log(`server listening on port ${port}`);
});
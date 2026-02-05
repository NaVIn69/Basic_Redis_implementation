
// when we call this function then it create a promise and after 2 sec it resolve 
export const Getproducts = () => new Promise((resolve, reject) => {
    setTimeout(() => {
        resolve(
            [
                {
                    id: 1,
                    name: "Product 1",
                    price: 30
                }
            ]


        )
    }, 2000);
})

export const ProductDetail = (id) => new Promise((resolve, reject) => {
    setTimeout(() => {
        resolve({
            Product: {
                id: id,
                name: `Product:${id}`,
                price: Math.random() * id * 1000
            }
        })
    }, 2000);
})
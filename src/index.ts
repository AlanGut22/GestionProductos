import express, { Express, Request, Response } from 'express';

const app: Express = express();
const port: number = 3000;

app.use(express.json());

let products = [
    { id: 1, name: "Laptop", price: 3500, category: "electronics" },
    { id: 2, name: "Keyboard", price: 150, category: "electronics" },
    { id: 3, name: "Shirt", price: 80, category: "clothing" },
    { id: 4, name: "Book", price: 40, category: "books" },
];

// Es para validar números
function isNumeric(value: any): boolean {
    return value !== undefined && value !== null && !Number.isNaN(Number(value));
}

// Función get
app.get("/products", (req: Request, res: Response) => {
    const { category, minPrice, maxPrice } = req.query;

    if (minPrice !== undefined && !isNumeric(minPrice)) {
        return res.status(400).json({ message: "minPrice must be a number" });
    }
    if (maxPrice !== undefined && !isNumeric(maxPrice)) {
        return res.status(400).json({ message: "maxPrice must be a number" });
    }

    let result = [...products];

    if (category !== undefined) {
        result = result.filter(
            (p) => p.category.toLowerCase() === String(category).toLowerCase()
        );
    }

    if (minPrice !== undefined) {
        const min = Number(minPrice);
        result = result.filter((p) => p.price >= min);
    }

    if (maxPrice !== undefined) {
        const max = Number(maxPrice);
        result = result.filter((p) => p.price <= max);
    }

    return res.json(result);
});

// Función get con id
app.get("/products/:id", (req: Request, res: Response) => {
    const { id } = req.params;

    if (!isNumeric(id)) {
        return res.status(400).json({ message: "id must be a number" });
    }

    const productId = Number(id);
    const product = products.find((p) => p.id === productId);

    if (!product) {
        return res.status(404).json({ message: `Product with id ${productId} not found` });
    }

    return res.json(product);
});

// Función post
app.post("/products", (req: Request, res: Response) => {
    const { name, price, category } = req.body;

    if (!name || price === undefined || !category) {
        return res.status(400).json({ message: "name, price and category are required" });
    }

    if (!isNumeric(price)) {
        return res.status(400).json({ message: "price must be a number" });
    }

    const newId = products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1;

    const newProduct = {
        id: newId,
        name: String(name),
        price: Number(price),
        category: String(category)
    };

    products.push(newProduct);

    return res.status(201).json(newProduct);
});

// Función put
app.put("/products/:id", (req: Request, res: Response) => {
    const { id } = req.params;

    if (!isNumeric(id)) {
        return res.status(400).json({ message: "id must be a number" });
    }

    const productId = Number(id);
    const index = products.findIndex((p) => p.id === productId);

    if (index === -1) {
        return res.status(404).json({ message: `Product with id ${productId} not found` });
    }

    const { name, price, category } = req.body;

    if (price !== undefined && !isNumeric(price)) {
        return res.status(400).json({ message: "price must be a number" });
    }

    const product = products[index];

    if (!product) {
        return res.status(500).json({ message: "Unexpected error: product is undefined" });
    }

    if (name !== undefined) {
        product.name = String(name);
    }
    if (price !== undefined) {
        product.price = Number(price);
    }
    if (category !== undefined) {
        product.category = String(category);
    }

    return res.json(product);
});

// Función delete
app.delete("/products/:id", (req: Request, res: Response) => {
    const { id } = req.params;

    if (!isNumeric(id)) {
        return res.status(400).json({ message: "id must be a number" });
    }

    const productId = Number(id);
    const index = products.findIndex((p) => p.id === productId);

    if (index === -1) {
        return res.status(404).json({ message: `Product with id ${productId} not found` });
    }

    const removed = products.splice(index, 1)[0];

    return res.json({ message: `Product with id ${productId} deleted`, product: removed });
});

app.listen(port, () => {
    console.log(`La aplicación está corriendo en http://localhost:${port}`)
})

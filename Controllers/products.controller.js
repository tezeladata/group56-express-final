//  WriteFile - ფაილების წაკითხვა და მათში ინფორმაციის ჩაწერა
const WriteFile = require("../Utils/WriteFile.js");

// ბაზის მისამართი
const DB = process.env.DB

const getProducts = async (req, res) => {
    const {query} = req;
    
    let {data} = req

    // თუ გვაქვს limit კუთვნილება query ობიექტში, მაშინ ეს ლიმიტი დავაწესოთ წამოღებულ ინფორმაციაზე
    if (query.limit) {
        if (Number(query.limit) < 0) {
            return res.status(204).json()
        }

        data = data.filter(prod => prod.id < parseInt(query.limit))
    }

    // თუ გვაქვს sort კუთვნილება query ობიექტში, მაშინ ინფორმაცია დავასორტიროთ კლებადობით ან ზრდადობით
    if (query.sort) {
        if (["asc", "ascending"].includes(query.sort.toLowerCase())) {
            data = data.sort((a, b) => a.price - b.price);
        } else if (["desc", "descending"].includes(query.sort.toLowerCase())) {
            data = data.sort((a, b) => b.price - a.price);
        } else {
            return res.status(204).json();
        }
    }

    // უკან ვაბრუნებთ ინფორმაციას - response
    res.status(200).json(data);
};

const getSingleProduct = async (req, res) => {
    // id არის პარამეტრი
    const id = parseInt(req.params.productId);

    let {data} = req

    // ვეძებთ ელემენტს
    const product = data.filter(prod => prod.id === id);

    // ელემენტი ვერ მოიძებნა
    if (product.length === 0) {
        res.status(404).send(`Item with id: ${id} not found!`);
    }

    // ელემენტი მოიძებნა
    res.status(200).json(product[0]);
};

const postProduct = async (req, res) => {
    // ყველა ინფორმაციის წამოღება
    let products = req.data

    // გამოგზავნილი პროდუქტის ინფორმაციის გაგება
    let newProduct = req.body;
    
    // არაზუსტი რაოდენობის გასაღებები
    if (Object.keys(newProduct).length !== 2) {
        return res.status(400).json("Not enough data or extra data")
    }

    // გასაღებები სწორი რაოდენობითაა, მაგრამ არ ემთხვევა ჩვენს ელემენტებს
    const keys = Object.keys(newProduct).sort();
    if (JSON.stringify(keys) !== JSON.stringify(["name", "price"].sort())) {
        return res.status(400).json("Wrong keys for product");
    }

    // პროდუქტის სტრუქტურა ყველანაირად სწორია, უბრალოდ ასეთი პროდუქტი უკვე გვაქვს მონაცემთა ბაზაში
    if (products.filter(prod => prod.name === newProduct.name).length > 0) {
        return res.status(400).json("Product with same name already exists")
    }

    // შემოწმებები გავლილია და ამ ელემენტის დამატება უკვე შეგვიძლია მონაცემთა ბაზაში
    newProduct.id = products.length;
    products.push(newProduct);

    const info = await WriteFile(DB, products);
    res.status(200).json(info);
};

const putProduct = async (req, res) => {
    // პროდუქტის id
    const {productId} = req.params;

    // გამოგზავნილი პროდუქტი
    const newProduct = req.body;

    // ყველა ელემენტი
    const products = req.data

    // ვიპოვოთ ელემენტი მოცემული id-ის გამოყენებით
    const foundProduct = products.filter(prod => prod.id === parseInt(productId));
    
    // როდესაც ასეთ ელემენტს ვერ ვპოულობთ
    if (foundProduct.length === 0) {
        return res.status(404).send("Item not found!")
    }

    // ახალი ინფორმაცია არაფერი არ გამოგზავნა
    if (newProduct.name === foundProduct[0].name && newProduct.price === foundProduct[0].price) {
        return res.status(400).send("No new data for product")
    }

    // შევცვალოთ ელემენტი
    if (newProduct.name) foundProduct[0].name = newProduct.name
    if (newProduct.price) foundProduct[0].price = newProduct.price;

    await WriteFile(DB, products);
    res.status(200).json(foundProduct[0]);
};

const deleteProduct = async (req, res) => {
    // პროდუქტის id
    const {productId} = req.params;

    // ყველა პროდუქტის მოძიება
    let products = req.data

    // პროდუქტის პოვნა
    const foundProduct = products.filter(prod => prod.id === parseInt(productId));

    // პროდუქტი ვერ ვიპოვეთ
    if (foundProduct.length === 0) {
        return res.status(404).send("Item not found")
    }

    // წავშალოთ პროდუქტი მონაცემთა ბაზიდან
    products = products.filter(prod => prod.id !== parseInt(productId));
    await WriteFile(DB, products);

    res.status(204).send()
};

module.exports = {getProducts, getSingleProduct, postProduct, putProduct, deleteProduct};
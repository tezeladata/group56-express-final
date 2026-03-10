// ძირითადი მოდულები
const express = require("express");
const morgan = require("morgan");
const {createWriteStream} = require("fs");
const errorhandler = require("errorhandler");
const dotenv = require("dotenv");

// იმისათვის, რომ environmental variables გამოვიყენოთ ნებისმიერ ფაილში, უნდა გადმოვწეროთ და დავაიმპორტოთ dotenv მოდული, შემდეგ კი მასზე გამოვიძახოთ config მეთოდი
dotenv.config();

// ვაიმპორტებთ პროდუქტების და მომხმარებლების როუტერებს
const productsRouter = require("./Routers/products.route.js");

// ReadFile - ფაილების წაკითხვა და მათში ინფორმაციის ჩაწერა
const ReadFile = require("./Utils/ReadFile.js");

// ბაზის მისამართი
const DB = process.env.DB

// შევქმნათ სერვერი
const app = express();

// შემოსული request ობიექტის body კუთვნილების ინფორმაციის გადაყვანა json-ის ფორმატიდან js-ის ფორმატში
app.use(express.json());

// მონაცემთა ბაზიდან ინფორმაციის წამოღება
app.use("/products", async (req, res, next) => {
    const data = await ReadFile(DB);
    req.data = data;

    next()
})

// logger middleware
app.use(morgan("tiny", { stream: createWriteStream('./request - response logs/app.log', { flags: 'a' }) }))

// პროდუქტების როუტერი
app.use("/products", productsRouter);

// error handling middleware
// როდესაც კონტროლერში არ ნებისმიერ route-ში გვექნება ერორი, მაგ დროს შეგვიძლია, რომ next-ს არგუმენტად გადავცეთ ერორის ობიექტი, რაც იმას გამოიწვევს, რომ ეს middleware გაეშვება და მომხარებელს უკან გაეგზავნება response
// app.use((err, req, res, next) => {
//     console.log(err.message)

//     const status = err.status || 500;
//     res.status(status).send(err.message);
// });

// error handling-ისთვის უკვე არსებობს middleware - errorhandler
app.use(errorhandler());

// გავუშვათ სერვერი
app.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT}`)
});
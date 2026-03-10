const express = require("express");

// შევქმნათ როუტერი
const productsRouter = express.Router();

// ამ როუტერისთვის საჭირო კონტროლერის ფუნქციები
const {getProducts, getSingleProduct, postProduct, putProduct, deleteProduct} = require("../Controllers/products.controller.js")

productsRouter.route("/")
    .get(getProducts) // ყველა ელემენტის დაბრუნება
    .post(postProduct); // ახალი ელემენტის დამატება

productsRouter.route("/:productId")
    .get(getSingleProduct) // /:id - ეს არის დინამიური ნაწილი - ანუ ამ ადგილას წინასწარ არ ვიცით რა ინფორმაცია იქნება ჩაწერილი. ამას ჩვენ ვეძახით პარამეტრს
    .put(putProduct) // ელემენტის შეცვლა
    .delete(deleteProduct); // ელემენტის წაშლა

module.exports = productsRouter;
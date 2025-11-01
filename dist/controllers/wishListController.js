"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getWishListUser = exports.removeFromWishList = exports.addToWishList = void 0;
const Products_1 = __importDefault(require("../models/Products"));
const responseHandler_1 = require("../utils/responseHandler");
const WishList_1 = __importDefault(require("../models/WishList")); // ✅ Make sure this model exists
// ✅ Add to Wishlist
const addToWishList = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.id;
        const { productId } = req.body;
        const product = yield Products_1.default.findById(productId);
        if (!product) {
            return (0, responseHandler_1.response)(res, 404, "Product not found");
        }
        let wishList = yield WishList_1.default.findOne({ user: userId });
        if (!wishList) {
            wishList = new WishList_1.default({ user: userId, products: [] });
        }
        if (!wishList.products.includes(productId)) {
            wishList.products.push(productId);
            yield wishList.save();
        }
        return (0, responseHandler_1.response)(res, 200, "Item added to wishlist successfully");
    }
    catch (error) {
        console.error(error);
        return (0, responseHandler_1.response)(res, 500, "Internal Server Error, please try again");
    }
});
exports.addToWishList = addToWishList;
// ✅ Remove from Cart
const removeFromWishList = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req.id;
        const { productId } = req.body;
        const wishList = yield WishList_1.default.findOne({ user: userId });
        if (!wishList) {
            return (0, responseHandler_1.response)(res, 404, "wishList not found for this user");
        }
        wishList.products = wishList.products.filter((id) => id.toString() !== productId);
        yield wishList.save();
        return (0, responseHandler_1.response)(res, 200, "Item removed from wishList successfully");
    }
    catch (error) {
        console.error(error);
        return (0, responseHandler_1.response)(res, 500, "Internal Server Error, please try again");
    }
});
exports.removeFromWishList = removeFromWishList;
// ✅ Get Cart by User
const getWishListUser = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const userId = req === null || req === void 0 ? void 0 : req.id;
        const wishList = yield WishList_1.default.findOne({ user: userId }).populate("product");
        if (!wishList) {
            return (0, responseHandler_1.response)(res, 404, "wishList is empty", { Products: [] });
        }
        yield wishList.save();
        return (0, responseHandler_1.response)(res, 200, "Cart fetched successfully", wishList);
    }
    catch (error) {
        console.error(error);
        return (0, responseHandler_1.response)(res, 500, "Internal Server Error, please try again");
    }
});
exports.getWishListUser = getWishListUser;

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
exports.getProductBySellerId = exports.deleteProduct = exports.getProductById = exports.getAllProducts = exports.createProduct = void 0;
const cloudnaryConfig_1 = require("../config/cloudnaryConfig");
const Products_1 = __importDefault(require("../models/Products"));
const responseHandler_1 = require("../utils/responseHandler");
// ✅ Create Product
const createProduct = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { title, subject, category, condition, classtype, price, author, edition, description, finalPrice, shippingCharge, paymentMode, paymentDetails, } = req.body;
        const sellerId = req.id;
        const images = req.files;
        if (!images || images.length === 0) {
            return (0, responseHandler_1.response)(res, 400, "Image is required");
        }
        let parsedPaymentDetails;
        try {
            parsedPaymentDetails = JSON.parse(paymentDetails);
        }
        catch (_a) {
            return (0, responseHandler_1.response)(res, 400, "Invalid payment details format");
        }
        // ✅ Payment validations
        if (paymentMode === "UPI" &&
            (!parsedPaymentDetails || !parsedPaymentDetails.upiId)) {
            return (0, responseHandler_1.response)(res, 400, "UPI ID is required");
        }
        if (paymentMode === "Bank Account" &&
            (!parsedPaymentDetails ||
                !parsedPaymentDetails.bankDetails ||
                !parsedPaymentDetails.bankDetails.accountNumber ||
                !parsedPaymentDetails.bankDetails.ifscCode ||
                !parsedPaymentDetails.bankDetails.bankName)) {
            return (0, responseHandler_1.response)(res, 400, "Bank account details are required for payment");
        }
        // ✅ Upload images to Cloudinary
        const uploadPromises = images.map((file) => (0, cloudnaryConfig_1.uploadToCloudinary)(file));
        const uploadedImages = yield Promise.all(uploadPromises);
        const imageUrls = uploadedImages.map((img) => img.secure_url);
        // ✅ Create and save product
        const product = new Products_1.default({
            title,
            subject,
            category,
            condition,
            classtype,
            price,
            author,
            edition,
            description,
            finalPrice,
            shippingCharge,
            paymentMode,
            paymentDetails: parsedPaymentDetails,
            seller: sellerId,
            images: imageUrls,
        });
        yield product.save();
        return (0, responseHandler_1.response)(res, 200, "Product created successfully", product);
    }
    catch (error) {
        console.error(error);
        return (0, responseHandler_1.response)(res, 500, "Internal server error, please try again");
    }
});
exports.createProduct = createProduct;
// ✅ Get all products
const getAllProducts = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const products = yield Products_1.default.find()
            .sort({ createdAt: -1 })
            .populate("seller", "name email");
        return (0, responseHandler_1.response)(res, 200, "Products fetched successfully", products);
    }
    catch (error) {
        console.error(error);
        return (0, responseHandler_1.response)(res, 500, "Internal server error, please try again");
    }
});
exports.getAllProducts = getAllProducts;
// ✅ Get product by ID
const getProductById = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const product = yield Products_1.default.findById(req.params.id).populate({
            path: "seller",
            select: "name email profilePicture phoneNumber address",
            populate: {
                path: "address",
                model: "Address",
            },
        });
        if (!product) {
            return (0, responseHandler_1.response)(res, 404, "Product not found for this id");
        }
        return (0, responseHandler_1.response)(res, 200, "Product fetched successfully", product);
    }
    catch (error) {
        console.error(error);
        return (0, responseHandler_1.response)(res, 500, "Internal server error, please try again");
    }
});
exports.getProductById = getProductById;
// ✅ Delete product
const deleteProduct = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const product = yield Products_1.default.findByIdAndDelete(req.params.productId);
        if (!product) {
            return (0, responseHandler_1.response)(res, 404, "Product not found for this id");
        }
        return (0, responseHandler_1.response)(res, 200, "Product deleted successfully");
    }
    catch (error) {
        console.error(error);
        return (0, responseHandler_1.response)(res, 500, "Internal server error, please try again");
    }
});
exports.deleteProduct = deleteProduct;
// ✅ Get products by seller ID
const getProductBySellerId = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const sellerId = req.params.sellerId;
        if (!sellerId) {
            return (0, responseHandler_1.response)(res, 400, "Seller not found please provide valid seller ID");
        }
        const products = yield Products_1.default.find({ seller: sellerId })
            .sort({ createdAt: -1 })
            .populate("seller", "name email profilePicture phoneNumber address");
        if (!products || products.length === 0) {
            return (0, responseHandler_1.response)(res, 404, "No products found for this seller");
        }
        return (0, responseHandler_1.response)(res, 200, "Products fetched by sellerId successfully", products);
    }
    catch (error) {
        console.error(error);
        return (0, responseHandler_1.response)(res, 500, "Internal server error, please try again");
    }
});
exports.getProductBySellerId = getProductBySellerId;

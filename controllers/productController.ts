import { Request, Response } from "express";
import { uploadToCloudinary } from "../config/cloudnaryConfig";
import Products from "../models/Products";
import { response } from "../utils/responseHandler";

// ✅ Create Product
export const createProduct = async (req: Request, res: Response) => {
  try {
    const {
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
      paymentDetails,
    } = req.body;

    const sellerId = (req as any).id;

    const images = req.files as Express.Multer.File[];
    if (!images || images.length === 0) {
      return response(res, 400, "Image is required");
    }

    let parsedPaymentDetails;
    try {
      parsedPaymentDetails = JSON.parse(paymentDetails);
    } catch {
      return response(res, 400, "Invalid payment details format");
    }

    // ✅ Payment validations
    if (
      paymentMode === "UPI" &&
      (!parsedPaymentDetails || !parsedPaymentDetails.upiId)
    ) {
      return response(res, 400, "UPI ID is required");
    }

    if (
      paymentMode === "Bank Account" &&
      (!parsedPaymentDetails ||
        !parsedPaymentDetails.bankDetails ||
        !parsedPaymentDetails.bankDetails.accountNumber ||
        !parsedPaymentDetails.bankDetails.ifscCode ||
        !parsedPaymentDetails.bankDetails.bankName)
    ) {
      return response(
        res,
        400,
        "Bank account details are required for payment"
      );
    }

    // ✅ Upload images to Cloudinary
    const uploadPromises = images.map((file) =>
      uploadToCloudinary(file as any)
    );
    const uploadedImages = await Promise.all(uploadPromises);
    const imageUrls = uploadedImages.map((img) => img.secure_url);

    // ✅ Create and save product
    const product = new Products({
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

    await product.save();

    return response(res, 200, "Product created successfully", product);
  } catch (error) {
    console.error(error);
    return response(res, 500, "Internal server error, please try again");
  }
};

// ✅ Get all products
export const getAllProducts = async (req: Request, res: Response) => {
  try {
    const products = await Products.find()
      .sort({ createdAt: -1 })
      .populate("seller", "name email");
    return response(res, 200, "Products fetched successfully", products);
  } catch (error) {
    console.error(error);
    return response(res, 500, "Internal server error, please try again");
  }
};

// ✅ Get product by ID
export const getProductById = async (req: Request, res: Response) => {
  try {
    const product = await Products.findById(req.params.id).populate({
      path: "seller",
      select: "name email profilePicture phoneNumber address",
      populate: {
        path: "address",
        model: "Address",
      },
    });

    if (!product) {
      return response(res, 404, "Product not found for this id");
    }

    return response(res, 200, "Product fetched successfully", product);
  } catch (error) {
    console.error(error);
    return response(res, 500, "Internal server error, please try again");
  }
};

// ✅ Delete product
export const deleteProduct = async (req: Request, res: Response) => {
  try {
    const product = await Products.findByIdAndDelete(req.params.productId);

    if (!product) {
      return response(res, 404, "Product not found for this id");
    }

    return response(res, 200, "Product deleted successfully");
  } catch (error) {
    console.error(error);
    return response(res, 500, "Internal server error, please try again");
  }
};

// ✅ Get products by seller ID
export const getProductBySellerId = async (req: Request, res: Response) => {
  try {
    const sellerId = req.params.sellerId;

    if (!sellerId) {
      return response(res, 400, "Seller not found please provide valid seller ID");
    }

    const products = await Products.find({ seller: sellerId })
      .sort({ createdAt: -1 })
      .populate("seller", "name email profilePicture phoneNumber address")
     

    if (!products || products.length === 0) {
      return response(res, 404, "No products found for this seller");
    }

    return response(res, 200, "Products fetched by sellerId successfully", products);
  } catch (error) {
    console.error(error);
    return response(res, 500, "Internal server error, please try again");
  }
};

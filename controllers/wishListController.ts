import { Request, Response } from "express";
import Products from "../models/Products";
import { response } from "../utils/responseHandler";
import CartItems, { ICartItem } from "../models/CartItems";
import WishList from "../models/WishList"; // ✅ Make sure this model exists

// ✅ Add to Wishlist
export const addToWishList = async (req: Request, res: Response) => {
  try {
    const userId = req.id;
    const { productId } = req.body;

    const product = await Products.findById(productId);
    if (!product) {
      return response(res, 404, "Product not found");
    }

    let wishList = await WishList.findOne({ user: userId });
    if (!wishList) {
      wishList = new WishList({ user: userId, products: [] });
    }

    if (!wishList.products.includes(productId)) {
      wishList.products.push(productId);
      await wishList.save();
    }

    return response(res, 200, "Item added to wishlist successfully");
  } catch (error) {
    console.error(error);
    return response(res, 500, "Internal Server Error, please try again");
  }
};

// ✅ Remove from Cart
export const removeFromWishList = async (req: Request, res: Response) => {
  try {
    const userId = req.id;
    const { productId } = req.body;

    const wishList = await WishList.findOne({ user: userId });
    if (!wishList) {
      return response(res, 404, "wishList not found for this user");
    }

    wishList.products = wishList.products.filter(
      (id) => id.toString() !== productId
    );

    await wishList.save();
    return response(res, 200, "Item removed from wishList successfully");
  } catch (error) {
    console.error(error);
    return response(res, 500, "Internal Server Error, please try again");
  }
};

// ✅ Get Cart by User
export const getWishListUser = async (req: Request, res: Response) => {
  try {
    const userId = req?.id;

    const wishList = await WishList.findOne({ user: userId }).populate("product");
    if (!wishList) {
      return response(res, 404, "wishList is empty", { Products: [] });
    }
    await wishList.save();
    return response(res, 200, "Cart fetched successfully", wishList);
  } catch (error) {
    console.error(error);
    return response(res, 500, "Internal Server Error, please try again");
  }
};

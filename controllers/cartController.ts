import { Request, Response } from "express";
import Products from "../models/Products";
import { response } from "../utils/responseHandler";
import CartItems, { ICartItem } from "../models/CartItems";

export const addToCart = async (req: Request, res: Response) => {
  try {
    const userId = req.id;
    const { productId, quantity } = req.body;

    if (!productId) {
      return response(res, 400, "Product ID is required");
    }

    const product = await Products.findById(productId);
    if (!product) {
      return response(res, 404, "Product not found");
    }

    if (product.seller.toString() === userId) {
      return response(res, 400, "You cannot add your own product to the cart");
    }

    let cart = await CartItems.findOne({ user: userId });
    if (!cart) {
      cart = new CartItems({ user: userId, items: [] });
    }

    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId
    );

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      const newItem: ICartItem = {
        product: productId,
        quantity,
      } as ICartItem;

      cart.items.push(newItem as ICartItem);
    }

    await cart.save();
    return response(res, 200, "Item added to cart successfully");
  } catch (error) {
    console.error(error);
    return response(res, 500, "Internal Server Error, please try again");
  }
};

export const removeFromCart = async (req: Request, res: Response) => {
  try {
    const userId = req.id;
    const { productId } = req.body;
    let cart = await CartItems.findOne({ user: userId });
    if (!cart) {
      return response(res, 404, "Cart not found for this user");
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() != productId
    );
    await cart.save();
    return response(res, 200, "Item added to cart successfully");
  } catch (error) {
    console.error(error);
    return response(res, 500, "Internal Server Error, please try again");
  }
};


export const getCartByUser = async (req: Request, res: Response) => {
  try {
    const userId = req.params.id;
    let cart = await CartItems.findOne({ user: userId });
    if (!cart) {
      return response(res, 404, "Cart is empty",{items:[]});
    }
    await cart.save();
    return response(res, 200, "User Cart successfully",cart);
  } catch (error) {
    console.error(error);
    return response(res, 500, "Internal Server Error, please try again");
  }
};


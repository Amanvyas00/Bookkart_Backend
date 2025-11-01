import mongoose, { Schema, Document } from "mongoose";

// 🧩 Interface for a single cart item
export interface ICartItem extends Document {
  product: mongoose.Types.ObjectId;
  quantity: number;
}

// 🛒 Interface for the main cart
export interface ICart extends Document {
  user: mongoose.Types.ObjectId;
  items: ICartItem[];
}

// 🧱 Schema for individual cart items
const cartItemSchema = new Schema<ICartItem>({
  product: { type: Schema.Types.ObjectId, ref: "Products", required: true }, // ✅ match your model name
  quantity: { type: Number, required: true, min: 1 },
});

// 🧱 Schema for the main cart
const cartSchema = new Schema<ICart>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    items: [cartItemSchema],
  },
  { timestamps: true } // ✅ correct spelling
);

// 🚀 Export model
export default mongoose.model<ICart>("Cart", cartSchema);

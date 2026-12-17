
import mongoose, { Schema, models, model } from "mongoose";

const savedShopSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    shop_id: {
      type: Number,
      required: true,
    },
    shop_name: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      default: "",
    },
    currency_code: {
      type: String,
      default: "",
    },
    listing_active_count: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent the same shop from being saved twice by one user.
savedShopSchema.index(
  { userId: 1, shop_id: 1 },
  { unique: true }
);

const SavedShop =
  models.SavedShop || model("SavedShop", savedShopSchema);

export default SavedShop;

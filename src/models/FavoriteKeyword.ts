
import mongoose, { Schema, models, model } from "mongoose";

const favoriteKeywordSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    keyword: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate favorite keywords for the same user.
favoriteKeywordSchema.index(
  { userId: 1, keyword: 1 },
  { unique: true }
);

const FavoriteKeyword =
  models.FavoriteKeyword ||
  model("FavoriteKeyword", favoriteKeywordSchema);

export default FavoriteKeyword;

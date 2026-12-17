
import mongoose, { Schema, models, model } from "mongoose";

const searchHistorySchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    shopName: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const SearchHistory =
  models.SearchHistory ||
  model("SearchHistory", searchHistorySchema);

export default SearchHistory;

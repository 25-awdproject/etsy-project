
import mongoose, { Schema, models, model } from "mongoose";

const reportSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    reportType: {
      type: String,
      required: true,
      enum: ["Shop Analysis", "Keyword Research", "Product Research"],
    },
    description: {
      type: String,
      default: "",
      trim: true,
    },
    findings: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Report = models.Report || model("Report", reportSchema);

export default Report;

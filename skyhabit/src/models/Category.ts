import mongoose, { Schema, Document, Model } from "mongoose";

export type CategoryType = "habit" | "task" | "wellness" | "all";

export interface ICategory extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  color?: string;
  icon?: string;
  type: CategoryType;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 50 },
    color: { type: String, default: "#006686" },
    icon: { type: String, default: "category" },
    type: {
      type: String,
      enum: ["habit", "task", "wellness", "all"],
      default: "all",
    },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

CategorySchema.index({ userId: 1, name: 1 }, { unique: true });

const Category: Model<ICategory> =
  mongoose.models.Category ||
  mongoose.model<ICategory>("Category", CategorySchema);

export default Category;

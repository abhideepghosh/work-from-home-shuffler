import mongoose, { Schema, model, models, type InferSchemaType } from "mongoose";

const EmployeeSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    addedDate: { type: Date, required: true, default: () => new Date() },
  },
  { timestamps: true }
);

export type EmployeeDoc = InferSchemaType<typeof EmployeeSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Employee =
  models.Employee || model("Employee", EmployeeSchema);

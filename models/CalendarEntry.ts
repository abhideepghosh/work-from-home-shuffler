import mongoose, { Schema, model, models, type InferSchemaType } from "mongoose";

export const ENTRY_TYPES = ["Generated", "Manual_Override"] as const;
export type EntryType = (typeof ENTRY_TYPES)[number];

const CalendarEntrySchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    employeeId: {
      type: Schema.Types.ObjectId,
      ref: "Employee",
      required: true,
    },
    /** UTC-midnight date for a single work day. */
    date: { type: Date, required: true },
    type: { type: String, enum: ENTRY_TYPES, required: true },
    /** ISO week key (e.g. "2026-W24") grouping the days of a generated week. */
    weekKey: { type: String, required: true },
  },
  { timestamps: true }
);

// Range queries for the visible month / horizon.
CalendarEntrySchema.index({ userId: 1, date: 1 });
// Prevent double-booking the same employee on the same day.
CalendarEntrySchema.index(
  { userId: 1, employeeId: 1, date: 1 },
  { unique: true }
);

export type CalendarEntryDoc = InferSchemaType<typeof CalendarEntrySchema> & {
  _id: mongoose.Types.ObjectId;
};

export const CalendarEntry =
  models.CalendarEntry || model("CalendarEntry", CalendarEntrySchema);

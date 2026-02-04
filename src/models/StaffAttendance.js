const mongoose = require("mongoose");

const staffAttendanceSchema = new mongoose.Schema({
  staffId: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // or Teacher model
  date: { type: Date, required: true },
  status: { type: String, enum: ["P", "A"], required: true }
});

staffAttendanceSchema.index({ staffId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("StaffAttendance", staffAttendanceSchema);

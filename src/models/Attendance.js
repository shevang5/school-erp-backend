const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema({
  enrollmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Enrollment" },
  date: Date,
  status: { type: String, enum: ["P", "A"] }
});

module.exports = mongoose.model("Attendance", attendanceSchema);

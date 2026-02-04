const mongoose = require("mongoose");


const attendanceSchema = new mongoose.Schema({
  enrollmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Enrollment" },
  date: { type: Date, required: true },
});

attendanceSchema.index({ enrollmentId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("Attendance", attendanceSchema);

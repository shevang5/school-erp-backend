const mongoose = require("mongoose");

const dailyAttendanceSchema = new mongoose.Schema({
  classRoomId: { type: mongoose.Schema.Types.ObjectId, ref: "ClassRoom" },
  date: { type: Date, required: true },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
});

dailyAttendanceSchema.index({ classRoomId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("DailyAttendance", dailyAttendanceSchema);

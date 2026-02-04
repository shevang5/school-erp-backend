const mongoose = require("mongoose");

const teacherAttendanceSchema = new mongoose.Schema({
  teacherId: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" },
  date: { type: Date, required: true },
  status: { type: String, enum: ["P", "A"], required: true }
});

teacherAttendanceSchema.index({ teacherId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("TeacherAttendance", teacherAttendanceSchema);

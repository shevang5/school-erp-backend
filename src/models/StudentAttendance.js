const mongoose = require("mongoose");

const studentAttendanceSchema = new mongoose.Schema({
  enrollmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Enrollment", unique: true },

  totalPresent: { type: Number, default: 0 },
  totalAbsent: { type: Number, default: 0 },

  absentDates: [
    {
      date: { type: Date, required: true }
    }
  ]
});

module.exports = mongoose.model("StudentAttendance", studentAttendanceSchema);

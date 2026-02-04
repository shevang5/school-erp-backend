const mongoose = require("mongoose");

const enrollmentSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student" },
  classRoomId: { type: mongoose.Schema.Types.ObjectId, ref: "ClassRoom" },
  rollNo: Number,
  status: { type: String, enum: ["active", "completed", "dropped"], default: "active" },
  result: {
  type: String,
  enum: ["pass", "fail", "drop"]
}

});

module.exports = mongoose.model("Enrollment", enrollmentSchema);

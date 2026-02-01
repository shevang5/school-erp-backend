const mongoose = require("mongoose");

const classRoomSchema = new mongoose.Schema({
  grade: Number,
  section: String,
  academicYearId: { type: mongoose.Schema.Types.ObjectId, ref: "AcademicYear" },
  classTeacherId: { type: mongoose.Schema.Types.ObjectId, ref: "Teacher" }
});

module.exports = mongoose.model("ClassRoom", classRoomSchema);

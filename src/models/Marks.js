const mongoose = require("mongoose");

const marksSchema = new mongoose.Schema({
  enrollmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Enrollment" },
  subject: String,
  examName: String,
  marks: Number,
  totalMarks: Number
});

module.exports = mongoose.model("Marks", marksSchema);

const mongoose = require("mongoose");

const academicYearSchema = new mongoose.Schema({
  year: { type: String, required: true }, // 2025-26
  isActive: { type: Boolean, default: false }
});

module.exports = mongoose.model("AcademicYear", academicYearSchema);

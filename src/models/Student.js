const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  name: String,
  dob: Date,
  admissionNo: String
});

module.exports = mongoose.model("Student", studentSchema);

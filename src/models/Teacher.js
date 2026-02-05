const mongoose = require("mongoose");

const teacherSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  name: String,
  phone: String,
  subject: String,   // ✅ MUST EXIST
});

module.exports = mongoose.model("Teacher", teacherSchema);


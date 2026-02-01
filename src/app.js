const express = require("express");
const cors = require("cors");
const auth = require("./middleware/auth.middleware");

const app = express();
app.use(cors());
app.use(express.json());

// app.use("/", (req, res) => {
//   res.send("API is running...");
// });
app.use("/api/auth", require("./routes/auth.routes"));
app.get("/api/test", auth, (req, res) => {
  res.json({ msg: "Protected route working", user: req.user });
});
app.use("/api/admin", require("./routes/admin.routes"));
app.use("/api/teacher", require("./routes/teacher.routes"));
app.use("/api/public", require("./routes/public.routes"));




module.exports = app;

const mongoose = require("mongoose");

const dashboardSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  theme: { type: String, default: "light" },
  background: { type: String, default: "#f0f0f0" },
  widgets: { type: Array, default: [] }
});

module.exports = mongoose.model("Dashboard", dashboardSchema);

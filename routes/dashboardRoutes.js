const express = require("express");
const Dashboard = require("../models/Dashboard");
const authMiddleware = require("../middleware/authMiddleware");
const router = express.Router();

// Get dashboard data
router.get("/", authMiddleware, async (req, res) => {
  let dashboard = await Dashboard.findOne({ userId: req.user });
  if (!dashboard) {
    dashboard = new Dashboard({ userId: req.user });
    await dashboard.save();
  }
  res.json(dashboard);
});

// Save dashboard data
router.post("/", authMiddleware, async (req, res) => {
  const { theme, background, widgets } = req.body;
  const dashboard = await Dashboard.findOneAndUpdate(
    { userId: req.user },
    { theme, background, widgets },
    { new: true, upsert: true }
  );
  res.json(dashboard);
});

module.exports = router;

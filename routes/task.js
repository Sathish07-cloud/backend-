const express = require("express");
const {
  createTask,
  getTask,
  deleteTask,
  getAllTaskStats,
} = require("../controllers/taskController");
const router = express.Router();

router.post("/createTask", createTask);
router.get("/getAllTasks", getTask);
router.delete("/deleteTask", deleteTask);
router.get("/getAllTaskStats", getAllTaskStats);
module.exports = router;

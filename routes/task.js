const express = require("express");
const {
  createTask,
  getTask,
  deleteTask,
  getAllTaskStats,
  getRecentTasks,
  filterTasksByStatus,
} = require("../controllers/taskController");
const { auth, authAdmin } = require("../middlewares/auth");
const router = express.Router();

router.post("/createTask", auth, authAdmin, createTask);
router.get("/getAllTasks", auth, getTask);
router.delete("/deleteTask", auth, authAdmin, deleteTask);
router.get("/getAllTaskStats", auth, getAllTaskStats);
router.get("/getRecentTasks", auth, getRecentTasks); //I want recent 5 tasks what ever I have created
router.get("/status/:status", auth, filterTasksByStatus);
//I should be getting tasks by priority for both admin and user
router.get("/tasksByPriority")
//admin or user should be able to filter tasks based on their status
module.exports = router;

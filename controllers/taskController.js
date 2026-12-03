const User = require("../models/user");
const Task = require("../models/tasks");
exports.createTask = async (req, res) => {
  try {
    let checkUserDetails = req.user;
    const { taskName, taskDescription, priority, assignTo } = req.body;
    if (!taskName || !taskDescription || !priority || !assignTo) {
      return res.status(400).json({
        success: false,
        message: "Please provide all the required fields",
      });
    }
    const checkUser = await User.findOne({ _id: assignTo });
    if (!checkUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    if (checkUser.status === false) {
      return res.status(400).json({
        success: false,
        message: "User is inactive",
      });
    }
    const createTask = await Task.create({
      title: taskName,
      description: taskDescription,
      priority: priority,
      assignedTo: assignTo,
      assignedBy: checkUserDetails._id,
    });
    return res.status(200).json({
      success: true,
      message: "Task created successfully",
      data: createTask,
    });
  } catch (err) {
    return res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};
exports.getTask = async (req, res) => {
  try {
    let checkUser = req.user.role;
    console.log("Check entry");
    let getAllTasks;
    if (checkUser === "admin") {
      getAllTasks = await Task.find({ assignedBy: req.user._id }).populate(
        "assignedTo",
        "name email",
      );
    } else {
      getAllTasks = await Task.find({ assignedTo: req.user.id }).populate(
        "assignedTo",
        "name email",
      );
    }
    return res.status(200).json({
      success: true,
      data: getAllTasks,
      message: "Tasks fetched successfully",
    });
  } catch (err) {
    return res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};
//only that admins task he will be able to delete
exports.deleteTask = async (req, res) => {
  try {
    console.log("Check function");
    const { id } = req.body;

    const deleteTask = await Task.findByIdAndDelete({
      _id: id,
      assignedBy: req.user._id,
    });
    if (!deleteTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (err) {
    return res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getAllTaskStats = async (req, res) => {
  try {
    let totalTasks;
    let totalPendingTasks;
    let totalInProgressTasks;
    let totalCompletedTasks;
    if (req.user.id === "admin") {
      [
        totalTasks,
        totalPendingTasks,
        totalInProgressTasks,
        totalCompletedTasks,
      ] = await Promise.all([
        Task.countDocuments({ assignedBy: req.user.id }),
        Task.countDocuments({ assignedBy: req.user.id, status: "pending" }),
        Task.countDocuments({ assignedBy: req.user.id, status: "in-progress" }),
        Task.countDocuments({ assignedBy: req.user.id, status: "completed" }),
      ]);
    } else {
      [
        totalTasks,
        totalPendingTasks,
        totalInProgressTasks,
        totalCompletedTasks,
      ] = await Promise.all([
        Task.countDocuments({ assignedTo: req.user.id }),
        Task.countDocuments({ assignedTo: req.user.id, status: "pending" }),
        Task.countDocuments({ assignedTo: req.user.id, status: "in-progress" }),
        Task.countDocuments({ assignedTo: req.user.id, status: "completed" }),
      ]);
    }
    return res.status(200).json({
      success: true,
      data: {
        totalTasks,
        totalPendingTasks,
        totalInProgressTasks,
        totalCompletedTasks,
      },
      message: "Task stats fetched successfully",
    });
  } catch (err) {
    return res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getRecentTasks = async (req, res) => {
  try {
    const userDetails = req.user;
    let tasks;
    if (userDetails.role === "admin") {
      tasks = await Task.find({ assignedBy: userDetails._id })
        .populate("assignedTo", "name email")
        .sort({ createdAt: -1 })
        .limit(5);
    } else {
      tasks = await Task.find({ assignedTo: userDetails._id })
        .sort({ createdAt: -1 })
        .limit(5);
    }
    return res.status(200).json({
      success: true,
      data: tasks,
      message: "Recent tasks fetched successfully",
    });
  } catch (err) {
    return res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

exports.filterTasksByStatus = async (req, res) => {
  try {
    const { status } = req.params;
    const user = user.req;
    let tasks;
    if (user.role === "admin") {
      tasks = await Task.find({ assignedBy: user._id, status: status });
    } else {
      tasks = await Task.find({ assignedTo: user._id, status: status });
    }
    return res.status(200).json({
      success: true,
      data: tasks,
    });
  } catch (err) {
    return res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

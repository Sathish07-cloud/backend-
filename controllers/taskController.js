const User = require("../models/user");
const Task = require("../models/tasks");

exports.createTask = async (req, res) => {
  try {
    const checkUserDetails = req.user;
    const { taskName, taskDescription, priority, assignTo } = req.body;

    if (!taskName || !taskDescription || !priority || !assignTo) {
      return res.status(400).json({
        success: false,
        message: "Please provide all the required fields",
      });
    }

    const checkUser = await User.findById(assignTo);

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
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getTask = async (req, res) => {
  try {
    let getAllTasks;

    if (req.user.role === "admin") {
      getAllTasks = await Task.find(
        { assignedBy: req.user._id },
        { populateAssignedTo: true },
      );
    } else {
      getAllTasks = await Task.find({
        assignedTo: req.user._id,
      });
    }

    return res.status(200).json({
      success: true,
      data: getAllTasks,
      message: "Tasks fetched successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.body;

    const deleteTask = await Task.findOneAndDelete({
      id,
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
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getAllTaskStats = async (req, res) => {
  try {
    const user = req.user;
    const filter =
      user.role === "admin"
        ? { assignedBy: user._id }
        : { assignedTo: user._id };

    const [
      totalTasks,
      totalPendingTasks,
      totalInProgressTasks,
      totalCompletedTasks,
    ] = await Promise.all([
      Task.countDocuments(filter),
      Task.countDocuments({ ...filter, status: "pending" }),
      Task.countDocuments({ ...filter, status: "in-progress" }),
      Task.countDocuments({ ...filter, status: "completed" }),
    ]);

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
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getRecentTasks = async (req, res) => {
  try {
    const user = req.user;

    const filter =
      user.role === "admin"
        ? { assignedBy: user._id }
        : { assignedTo: user._id };

    const tasks = await Task.find(filter, {
      populateAssignedTo: true,
      sortDesc: true,
      limit: 5,
    });

    return res.status(200).json({
      success: true,
      data: tasks,
      message: "Recent tasks fetched successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.filterTasksByStatus = async (req, res) => {
  try {
    const { status } = req.params;
    const user = req.user;

    const filter =
      user.role === "admin"
        ? { assignedBy: user._id, status: status }
        : { assignedTo: user._id, status: status };

    const tasks = await Task.find(filter, { populateAssignedTo: true });

    return res.status(200).json({
      success: true,
      data: tasks,
      message: "Tasks fetched successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.tasksByPriority = async (req, res) => {
  try {
    const user = req.user;
    const { priority } = req.query;

    const filter =
      user.role === "admin"
        ? { assignedBy: user._id }
        : { assignedTo: user._id };

    if (priority) {
      filter.priority = priority;
    }

    const tasks = await Task.find(filter, {
      populateAssignedTo: true,
      sortDesc: true,
    });

    return res.status(200).json({
      success: true,
      data: tasks,
      message: "Tasks fetched successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.updateTaskStatus = async (req, res) => {
  try {
    const { id, status } = req.body;

    const allowedStatus = ["pending", "in-progress", "completed"];

    if (!id || !allowedStatus.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid task ID and status",
      });
    }

    const updatedTask = await Task.findOneAndUpdate(
      {
        id,
        assignedTo: req.user._id,
      },
      {
        status: status,
      },
    );

    if (!updatedTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found or you are not authorized to update it",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task status updated successfully",
      data: updatedTask,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

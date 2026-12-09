const User = require("../models/user");
const bcrypt = require("bcrypt");
exports.createUser = async (req, res) => {
  try {
    const { email, name, password, status, role } = req.body;
    if (!email || !name || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide all the required fields",
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const createUser = await User.create({
      email,
      name,
      password: hashedPassword,
      status,
      role,
    });
    return res.status(200).json({
      success: true,
      message: "User created successfully",
      data: createUser,
    });
  } catch (err) {
    console.log("Error", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
exports.getAllUsers = async (req, res) => {
  try {
    const getAllUsers = await User.find({ role: "user" });
    return res.status(200).json({
      success: true,
      data: getAllUsers,
      message: "Users fetched successfully",
    });
  } catch (e) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
exports.blockUsers = async (req, res) => {
  try {
    const { userId, id } = req.body;
    const targetId = userId || id;
    if (!targetId) {
      return res.status(400).json({
        success: false,
        message: "Please provide userId",
      });
    }
    const checkUser = await User.findById(targetId);

    if (!checkUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await User.findByIdAndUpdate(targetId, { status: !checkUser.status });
    return res.status(200).json({
      success: true,
      message: "User updated successfully",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: err,
    });
  }
};
exports.deleteUsers = async (req, res) => {
  try {
    const { id } = req.body;
    await User.findByIdAndDelete(id);
    return res.status(200).json({
      success: true,
      message: "User is deleted",
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: err,
    });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;

    if (!name || !name.trim() || !email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required",
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: cleanEmail,
      excludeId: req.user._id,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "This email is already registered",
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      {
        name: cleanName,
        email: cleanEmail,
      },
      { excludePassword: true },
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: updatedUser,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

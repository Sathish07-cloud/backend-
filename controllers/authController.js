const User = require("../models/user");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cookie = require("cookie-parser");
exports.loginFunction = async (req, res) => {
  try {
    console.log("=>(HELLO)<=");
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide all the details",
      });
    }
    const checkUser = await User.findOne({ email: email });
    if (!checkUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    if ((await bcrypt.compare(password, checkUser.password)) == false) {
      return res.status(200).json({
        success: true,
        message: "Password is wrong",
      });
    }
    const token = jwt.sign({ id: checkUser._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });
    res.cookie("pulseworks_token", token, {
      httpOnly: true,
      maxAge: 3600000,
      secure: false,
      sameSite: "max",
    });
    return res.status(200).json({
      success: true,
      message: "User logged in successfully",
      user: {
        id: checkUser._id,
        name: checkUser.name,
        email: checkUser.email,
        role: checkUser.role,
      },
      token: token,
    });
  } catch (err) {
    return res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};
exports.logoutFunction = async (req, res) => {
  try {
    res.clearCookie("pulseworks_token");
    return res.status(200).json({
      success: true,
      message: "User logged out successfully",
    });
  } catch (err) {
    return res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

const jwt = require("jsonwebtoken");
const User = require("../models/user");
exports.auth = async (req, res, next) => {
  try {
    console.log("=>(HELLO)<=");
    const token = req.cookies.pulseworks_token;
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access",
      });
    }
    const p = jwt.verify(token, process.env.JWT_SECRET);
    if (!p) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized access",
      });
    }
    const user = await User.findById(p.id, { excludePassword: true });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "No user found",
      });
    }
    req.user = user;
    next();
  } catch (err) {
    console.log("=>(HELLO)<=",err);
    return res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

exports.authAdmin = async (req, res, next) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(401).json({
        success: false,
        message: "This route is only for admin users",
      });
    }
    next();
  } catch (err) {
    return res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

exports.authUsers = async (req, res, next) => {
  try {
    if (req.user.role !== "user") {
      return res.status(401).json({
        success: false,
        message: "This route is only for users",
      });
    }
    next();
  } catch (err) {
    return res.status(404).json({
      success: false,
      message: err.message,
    });
  }
};

const express = require("express");

const {
  createUser,
  getAllUsers,
  blockUsers,
  deleteUsers,
  updateProfile,
} = require("../controllers/userController");
const { auth } = require("../middlewares/auth");
const router = express.Router();
router.post("/createUser", createUser);
router.get("/getAllUsers", getAllUsers);
router.post("/blockUser", blockUsers);
router.delete("/deleteUser", deleteUsers);
router.put("/updateProfile", auth, updateProfile);
module.exports = router;

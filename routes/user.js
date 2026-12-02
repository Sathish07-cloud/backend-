const express = require("express");
const router = express.Router();
const {
  createUser,
  getAllUsers,
  blockUsers,
  deleteUsers,
} = require("../controllers/authController");

router.post("/createUser", createUser);
router.get("/getAllUsers", getAllUsers);
router.post("/blockUser", blockUsers);
router.delete("/deleteUser", deleteUsers);
module.exports = router;

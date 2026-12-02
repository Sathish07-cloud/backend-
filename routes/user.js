const express = require("express");
const {
  createUser,
  getAllUsers,
  blockUsers,
  deleteUsers,
} = require("../controllers/userController");
const router = express.Router();

router.post("/createUser", createUser);
router.get("/getAllUsers", getAllUsers);
router.post("/blockUser", blockUsers);
router.delete("/deleteUser", deleteUsers);
module.exports = router;

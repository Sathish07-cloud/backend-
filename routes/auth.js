const express = require("express");
const {
  loginFunction,
  logoutFunction,
} = require("../controllers/authController");

const router = express.Router();
router.post("/login", loginFunction);
router.post("/logout", logoutFunction);
module.exports = router;

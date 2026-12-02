const express = require("express");
const { loginFunction } = require("../controllers/authController");

const router = express.Router();
router.post("/login", loginFunction);

module.exports = router;

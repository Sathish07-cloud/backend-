const mongoose = require("mongoose");
exports.connect = async () => {
  try {
    await mongoose.connect(
      "mongodb://127.0.0.1:27017/sri-eshwar-final-project",
    );
    console.log("Connection is successful");
  } catch (e) {
    console.log("Not able to connect");
  }
};

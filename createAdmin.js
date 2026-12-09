require("dotenv").config({
  path: require("path").join(__dirname, ".env"),
});
const bcrypt = require("bcrypt");
const User = require("./models/user");

async function createAdmin() {
  try {
    const email = "admin@example.com";
    const name = "Admin";
    const password = "ChangeThisPassword123";

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log("User already exists:", email);
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "admin",
      status: true,
    });

    console.log("Admin user created successfully:", admin.email);
  } catch (error) {
    console.log("Error:", error.message);
  }
}

createAdmin();

const request = require("supertest");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = "test_jwt_secret_123";
process.env.NODE_ENV = "test";

jest.mock("../db/db", () => ({
  connect: jest.fn().mockResolvedValue(undefined),
  getSupabase: jest.fn(),
}));

jest.mock("../models/user", () => ({
  findOne: jest.fn(),
  findById: jest.fn(),
  find: jest.fn(),
  create: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findByIdAndDelete: jest.fn(),
}));

jest.mock("../models/tasks", () => ({
  create: jest.fn(),
  find: jest.fn(),
  countDocuments: jest.fn(),
  findOneAndDelete: jest.fn(),
  findOneAndUpdate: jest.fn(),
}));

const app = require("../index");
const User = require("../models/user");
const Task = require("../models/tasks");

describe("PulseWork Backend API", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Health & Root endpoints", () => {
    test("GET / returns 200 and status message", async () => {
      const res = await request(app).get("/");
      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({
        success: true,
        message: "The data is running properly",
      });
    });

    test("GET /health returns 200 ok", async () => {
      const res = await request(app).get("/health");
      expect(res.statusCode).toBe(200);
      expect(res.body).toEqual({ ok: true });
    });
  });

  describe("Auth endpoints (/api/v1/auth)", () => {
    test("POST /api/v1/auth/login returns 400 when fields are missing", async () => {
      const res = await request(app)
        .post("/api/v1/auth/login")
        .send({ email: "admin@example.com" });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test("POST /api/v1/auth/login returns 404 when user is not found", async () => {
      User.findOne.mockResolvedValue(null);

      const res = await request(app)
        .post("/api/v1/auth/login")
        .send({ email: "missing@example.com", password: "Password123" });

      expect(res.statusCode).toBe(404);
      expect(res.body.message).toBe("User not found");
    });

    test("POST /api/v1/auth/login returns 401 when password is incorrect", async () => {
      const hashedPassword = await bcrypt.hash("CorrectPass123", 10);
      User.findOne.mockResolvedValue({
        _id: "user-1",
        name: "Admin",
        email: "admin@example.com",
        password: hashedPassword,
        role: "admin",
      });

      const res = await request(app)
        .post("/api/v1/auth/login")
        .send({ email: "admin@example.com", password: "WrongPassword" });

      expect(res.statusCode).toBe(401);
      expect(res.body.message).toBe("Password is incorrect");
    });

    test("POST /api/v1/auth/login returns 200 and sets cookie on valid login", async () => {
      const hashedPassword = await bcrypt.hash("ChangeThisPassword123", 10);
      User.findOne.mockResolvedValue({
        _id: "admin-1",
        name: "Admin",
        email: "admin@example.com",
        password: hashedPassword,
        role: "admin",
      });

      const res = await request(app)
        .post("/api/v1/auth/login")
        .send({
          email: "admin@example.com",
          password: "ChangeThisPassword123",
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe("admin@example.com");
      expect(res.headers["set-cookie"]).toBeDefined();
    });

    test("POST /api/v1/auth/logout returns 200", async () => {
      const res = await request(app).post("/api/v1/auth/logout");
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe("Task endpoints (/api/v1/task)", () => {
    test("GET /api/v1/task/getAllTasks returns 401 without token", async () => {
      const res = await request(app).get("/api/v1/task/getAllTasks");
      expect(res.statusCode).toBe(401);
    });

    test("GET /api/v1/task/getAllTasks returns tasks for authenticated admin", async () => {
      const token = jwt.sign({ id: "admin-1" }, process.env.JWT_SECRET);
      User.findById.mockResolvedValue({
        _id: "admin-1",
        name: "Admin",
        email: "admin@example.com",
        role: "admin",
        status: true,
      });
      Task.find.mockResolvedValue([
        {
          _id: "task-1",
          title: "Test Task",
          description: "Test Desc",
          priority: "medium",
          status: "pending",
        },
      ]);

      const res = await request(app)
        .get("/api/v1/task/getAllTasks")
        .set("Cookie", [`pulseworks_token=${token}`]);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
    });

    test("POST /api/v1/task/createTask rejects non-admin user with 401", async () => {
      const token = jwt.sign({ id: "user-1" }, process.env.JWT_SECRET);
      User.findById.mockResolvedValue({
        _id: "user-1",
        name: "Normal User",
        email: "user@example.com",
        role: "user",
        status: true,
      });

      const res = await request(app)
        .post("/api/v1/task/createTask")
        .set("Cookie", [`pulseworks_token=${token}`])
        .send({
          taskName: "Test",
          taskDescription: "Desc",
          priority: "low",
          assignTo: "user-1",
        });

      expect(res.statusCode).toBe(401);
    });

    test("POST /api/v1/task/createTask creates task for admin", async () => {
      const token = jwt.sign({ id: "admin-1" }, process.env.JWT_SECRET);
      User.findById
        .mockResolvedValueOnce({
          _id: "admin-1",
          name: "Admin",
          email: "admin@example.com",
          role: "admin",
          status: true,
        })
        .mockResolvedValueOnce({
          _id: "user-2",
          name: "Sathish",
          email: "sathish@example.com",
          role: "user",
          status: true,
        });

      Task.create.mockResolvedValue({
        _id: "task-99",
        title: "hello",
        description: "desc",
        priority: "medium",
        status: "pending",
        assignedTo: "user-2",
        assignedBy: "admin-1",
      });

      const res = await request(app)
        .post("/api/v1/task/createTask")
        .set("Cookie", [`pulseworks_token=${token}`])
        .send({
          taskName: "hello",
          taskDescription: "desc",
          priority: "medium",
          assignTo: "user-2",
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe("hello");
    });
  });
});

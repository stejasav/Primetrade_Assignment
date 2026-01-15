require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");

const authRoutes = require("./auth");
const { authRequired } = require("./middleware");

const prisma = new PrismaClient();
const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));
app.use(express.json());

app.get("/health", (req, res) => res.json({ ok: true }));

// Auth
app.use("/auth", authRoutes);

// Profile
app.get("/me", authRequired, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.userId },
    select: { id: true, name: true, email: true, createdAt: true },
  });
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(user);
});

app.put("/me", authRequired, async (req, res) => {
  const { name, email } = req.body || {};
  if (!name || !email)
    return res.status(400).json({ message: "name and email required" });

  try {
    const user = await prisma.user.update({
      where: { id: req.user.userId },
      data: { name, email },
      select: { id: true, name: true, email: true, createdAt: true },
    });
    res.json(user);
  } catch (e) {
    // likely unique email collision
    res
      .status(400)
      .json({ message: "Could not update profile (email may already exist)" });
  }
});

// Tasks CRUD (protected)
app.get("/tasks", authRequired, async (req, res) => {
  const tasks = await prisma.task.findMany({
    where: { userId: req.user.userId },
    orderBy: { id: "desc" },
    select: {
      id: true,
      title: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  res.json(tasks);
});

app.post("/tasks", authRequired, async (req, res) => {
  const { title, status } = req.body || {};
  if (!title || !String(title).trim())
    return res.status(400).json({ message: "title required" });

  const st = status || "todo";
  if (!["todo", "in_progress", "done"].includes(st)) {
    return res.status(400).json({ message: "invalid status" });
  }

  const task = await prisma.task.create({
    data: { title: String(title).trim(), status: st, userId: req.user.userId },
    select: {
      id: true,
      title: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  res.json(task);
});

app.patch("/tasks/:id", authRequired, async (req, res) => {
  const id = Number(req.params.id);
  const { title, status } = req.body || {};
  if (!Number.isFinite(id))
    return res.status(400).json({ message: "invalid id" });

  const data = {};
  if (typeof title === "string") data.title = title.trim();
  if (typeof status === "string") data.status = status;

  if (data.status && !["todo", "in_progress", "done"].includes(data.status)) {
    return res.status(400).json({ message: "invalid status" });
  }

  // ensure task belongs to user
  const existing = await prisma.task.findFirst({
    where: { id, userId: req.user.userId },
  });
  if (!existing) return res.status(404).json({ message: "Task not found" });

  const updated = await prisma.task.update({
    where: { id },
    data,
    select: {
      id: true,
      title: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  res.json(updated);
});

app.delete("/tasks/:id", authRequired, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isFinite(id))
    return res.status(400).json({ message: "invalid id" });

  const existing = await prisma.task.findFirst({
    where: { id, userId: req.user.userId },
  });
  if (!existing) return res.status(404).json({ message: "Task not found" });

  await prisma.task.delete({ where: { id } });
  res.json({ ok: true });
});

// Basic error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

const port = process.env.PORT || 4000;
app.listen(port, () =>
  console.log(`Backend running on http://localhost:${port}`)
);

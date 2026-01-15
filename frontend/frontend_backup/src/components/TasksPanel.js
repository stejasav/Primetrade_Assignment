import { useEffect, useMemo, useState } from "react";
import Button from "./Button";
import Card from "./Card";
import {
  listTasksApi,
  createTaskApi,
  updateTaskApi,
  deleteTaskApi,
} from "../api/tasks";

export default function TasksPanel({ onTasksChange }) {
  const [tasks, setTasks] = useState([]);
  const [query, setQuery] = useState("");
  const [form, setForm] = useState({ title: "", status: "todo" });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState("");
  const [viewMode, setViewMode] = useState("kanban");

  const [draggingTask, setDraggingTask] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setErr("");
      try {
        const data = await listTasksApi();
        if (mounted) {
          setTasks(data);
          if (onTasksChange) onTasksChange(data);
        }
      } catch (e) {
        if (mounted) setErr(e?.message || "Failed to load tasks");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, [onTasksChange]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks.filter((t) => {
      const qOk = !q ? true : (t.title || "").toLowerCase().includes(q);
      return qOk;
    });
  }, [tasks, query]);

  const grouped = useMemo(() => {
    const g = { todo: [], in_progress: [], done: [] };
    for (const t of filtered) {
      const key = t.status || "todo";
      if (!g[key]) g[key] = [];
      g[key].push(t);
    }
    return g;
  }, [filtered]);

  const columns = [
    {
      id: "todo",
      title: "To Do",
      color: "blue",
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
          />
        </svg>
      ),
    },
    {
      id: "in_progress",
      title: "In Progress",
      color: "yellow",
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
    {
      id: "done",
      title: "Completed",
      color: "green",
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
  ];

  const startEdit = (task) => {
    setEditingId(task.id);
    setForm({ title: task.title || "", status: task.status || "todo" });
    setErr("");
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ title: "", status: "todo" });
    setErr("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr("");

    const title = form.title.trim();
    if (!title) return setErr("Title is required.");

    setSubmitting(true);
    try {
      if (editingId) {
        const updated = await updateTaskApi(editingId, {
          title,
          status: form.status,
        });
        const newTasks = tasks.map((t) => (t.id === editingId ? updated : t));
        setTasks(newTasks);
        if (onTasksChange) onTasksChange(newTasks);
      } else {
        const created = await createTaskApi({ title, status: form.status });
        const newTasks = [created, ...tasks];
        setTasks(newTasks);
        if (onTasksChange) onTasksChange(newTasks);
      }
      resetForm();
    } catch (e2) {
      setErr(e2?.message || "Failed to save task");
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    setErr("");
    setSubmitting(true);
    try {
      await deleteTaskApi(id);
      const newTasks = tasks.filter((t) => t.id !== id);
      setTasks(newTasks);
      if (onTasksChange) onTasksChange(newTasks);
      if (editingId === id) resetForm();
    } catch (e2) {
      setErr(e2?.message || "Failed to delete task");
    } finally {
      setSubmitting(false);
    }
  };

  const moveTask = async (taskId, newStatus) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === newStatus) return;

    setErr("");
    setSubmitting(true);
    try {
      const updated = await updateTaskApi(taskId, {
        title: task.title,
        status: newStatus,
      });
      const newTasks = tasks.map((t) => (t.id === taskId ? updated : t));
      setTasks(newTasks);
      if (onTasksChange) onTasksChange(newTasks);
    } catch (e) {
      setErr(e?.message || "Failed to move task");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDragStart = (e, task) => {
    setDraggingTask(task);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e, columnId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverColumn(columnId);
  };

  const handleDragLeave = () => {
    setDragOverColumn(null);
  };

  const handleDrop = (e, columnId) => {
    e.preventDefault();
    setDragOverColumn(null);

    if (draggingTask && draggingTask.status !== columnId) {
      moveTask(draggingTask.id, columnId);
    }
    setDraggingTask(null);
  };

  const handleDragEnd = () => {
    setDraggingTask(null);
    setDragOverColumn(null);
  };

  const getColumnColor = (color, variant = "bg") => {
    const colors = {
      blue: {
        bg: "bg-blue-50",
        border: "border-blue-200",
        text: "text-blue-700",
        badge: "bg-blue-100",
        hover: "hover:border-blue-400",
        dragOver: "border-blue-500 bg-blue-100",
      },
      yellow: {
        bg: "bg-yellow-50",
        border: "border-yellow-200",
        text: "text-yellow-700",
        badge: "bg-yellow-100",
        hover: "hover:border-yellow-400",
        dragOver: "border-yellow-500 bg-yellow-100",
      },
      green: {
        bg: "bg-green-50",
        border: "border-green-200",
        text: "text-green-700",
        badge: "bg-green-100",
        hover: "hover:border-green-400",
        dragOver: "border-green-500 bg-green-100",
      },
    };
    return colors[color]?.[variant] || "";
  };

  return (
    <Card>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between gap-3 flex-nowrap min-w-0 overflow-x-auto">
        <div className="flex items-center gap-3 min-w-0">
          <h2 className="text-lg font-semibold whitespace-nowrap shrink-0">
            Tasks Board
          </h2>

          <span className="hidden sm:inline-flex px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-700 font-medium whitespace-nowrap">
            {filtered.length} tasks
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-nowrap">
          <button
            onClick={() => setViewMode("kanban")}
            className={`px-2 sm:px-4 py-2 rounded-lg text-sm font-medium transition whitespace-nowrap flex items-center gap-2 ${
              viewMode === "kanban"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
            aria-pressed={viewMode === "kanban"}
            title="Kanban"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2"
              />
            </svg>

            <span className="hidden sm:inline">Kanban</span>
          </button>

          <button
            onClick={() => setViewMode("list")}
            className={`px-2 sm:px-4 py-2 rounded-lg text-sm font-medium transition whitespace-nowrap flex items-center gap-2 ${
              viewMode === "list"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
            aria-pressed={viewMode === "list"}
            title="List"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>

            <span className="hidden sm:inline">List</span>
          </button>
        </div>
      </div>

      {err && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 flex items-start gap-2">
          <svg
            className="w-5 h-5 flex-shrink-0 mt-0.5"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
          <span>{err}</span>
        </div>
      )}

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg
              className="h-5 w-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <input
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks across all columns..."
          />
        </div>
      </div>

      {/* Add Task */}
      <div className="mb-6 rounded-2xl border-2 border-dashed border-gray-300 bg-gradient-to-br from-gray-50 to-blue-50/30 p-5 transition-all">
        <div className="flex items-center gap-2 mb-4">
          <h3 className="font-semibold text-gray-900 ml-1">
            {editingId ? "Edit Task" : "Create New Task"}
          </h3>
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
          <input
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="Enter task title..."
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit(e);
              }
            }}
          />

          <div className="relative">
            <select
              className="appearance-none w-full sm:w-auto px-4 pr-10 py-3 border border-gray-300 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              value={form.status}
              onChange={(e) =>
                setForm((p) => ({ ...p, status: e.target.value }))
              }
            >
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="done">Completed</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
              <svg
                className="w-4 h-4 text-gray-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={submit}
              disabled={submitting}
              className="whitespace-nowrap"
            >
              {submitting ? "Saving..." : editingId ? "Update" : "Add Task"}
            </Button>
            {editingId && (
              <Button variant="ghost" onClick={resetForm} disabled={submitting}>
                Cancel
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* View */}
      {loading ? (
        <div className="rounded-xl border p-12 text-center">
          <div className="flex items-center justify-center gap-2 text-gray-600">
            <svg
              className="animate-spin h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <span>Loading tasks...</span>
          </div>
        </div>
      ) : viewMode === "kanban" ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {columns.map((column) => (
            <div
              key={column.id}
              className={`rounded-2xl border-2 ${getColumnColor(
                column.color,
                "border"
              )} ${getColumnColor(
                column.color,
                "bg"
              )} p-4 transition-all min-h-[400px] ${
                dragOverColumn === column.id
                  ? getColumnColor(column.color, "dragOver")
                  : ""
              }`}
              onDragOver={(e) => handleDragOver(e, column.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, column.id)}
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-8 h-8 ${getColumnColor(
                      column.color,
                      "badge"
                    )} rounded-lg flex items-center justify-center ${getColumnColor(
                      column.color,
                      "text"
                    )}`}
                  >
                    {column.icon}
                  </div>
                  <h3 className="font-semibold text-gray-900">
                    {column.title}
                  </h3>
                </div>
                <span
                  className={`px-2.5 py-1 ${getColumnColor(
                    column.color,
                    "badge"
                  )} ${getColumnColor(
                    column.color,
                    "text"
                  )} rounded-full text-xs font-bold`}
                >
                  {grouped[column.id]?.length || 0}
                </span>
              </div>

              <div className="space-y-3">
                {grouped[column.id]?.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 text-sm">
                    <svg
                      className="w-12 h-12 mx-auto mb-2 opacity-50"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
                      />
                    </svg>
                    No tasks yet
                  </div>
                ) : (
                  grouped[column.id]?.map((task) => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task)}
                      onDragEnd={handleDragEnd}
                      className={`bg-white rounded-xl p-4 border-2 border-gray-200 hover:border-gray-300 hover:shadow-md transition-all cursor-move group ${
                        draggingTask?.id === task.id
                          ? "opacity-50 rotate-2 scale-95"
                          : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <h4 className="font-medium text-gray-900 flex-1 break-words leading-snug">
                          {task.title}
                        </h4>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => startEdit(task)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                            title="Edit"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                              />
                            </svg>
                          </button>
                          <button
                            onClick={() => remove(task.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition"
                            title="Delete"
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                              />
                            </svg>
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <svg
                          className="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        <span>Created {new Date().toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-gray-300 p-12 text-center">
              <svg
                className="w-16 h-16 mx-auto text-gray-400 mb-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <p className="text-gray-600 font-medium">No tasks found</p>
              <p className="text-sm text-gray-500 mt-1">
                {tasks.length === 0
                  ? "Create your first task to get started"
                  : "Try adjusting your search"}
              </p>
            </div>
          ) : (
            filtered.map((t) => (
              <div
                key={t.id}
                className="group rounded-xl border bg-white p-4 hover:shadow-md transition-all hover:border-blue-300"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 mb-2 break-words">
                      {t.title}
                    </h4>
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
                          t.status === "done"
                            ? "bg-green-100 text-green-700 border-green-200"
                            : t.status === "in_progress"
                            ? "bg-yellow-100 text-yellow-700 border-yellow-200"
                            : "bg-blue-100 text-blue-700 border-blue-200"
                        }`}
                      >
                        {t.status === "done"
                          ? "Completed"
                          : t.status === "in_progress"
                          ? "In Progress"
                          : "To Do"}
                      </span>
                      <span className="text-xs text-gray-500">
                        Created {new Date().toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => startEdit(t)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                    </button>
                    <button
                      onClick={() => remove(t.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </Card>
  );
}

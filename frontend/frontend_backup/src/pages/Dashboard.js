import Navbar from "../components/Navbar";
import Container from "../components/Container";
import ProfilePanel from "../components/ProfilePanel";
import TasksPanel from "../components/TasksPanel";
import { useMemo, useState } from "react";

const DUMMY_ACTIVITY = [
  {
    id: 1,
    action: "Completed task",
    task: "API Integration",
    time: "2 hours ago",
    type: "complete",
  },
  {
    id: 2,
    action: "Created new task",
    task: "Dashboard UI",
    time: "5 hours ago",
    type: "create",
  },
  {
    id: 3,
    action: "Updated task",
    task: "Backend Setup",
    time: "1 day ago",
    type: "update",
  },
  {
    id: 4,
    action: "Profile updated",
    task: "Changed email",
    time: "2 days ago",
    type: "profile",
  },
];

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "done").length;
    const inProgress = tasks.filter((t) => t.status === "in_progress").length;
    const todo = tasks.filter((t) => t.status === "todo").length;
    const completionRate =
      total > 0 ? Math.round((completed / total) * 100) : 0;

    return { total, completed, inProgress, todo, completionRate };
  }, [tasks]);

  const today = useMemo(() => {
    return new Date().toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Navbar />

      <Container>
        <main className="py-8 space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome back! 👋
              </h1>
              <p className="text-gray-600 mt-1">
                Here’s what’s happening with your tasks today.
              </p>
            </div>

            <div className="hidden lg:flex items-center gap-2 text-sm text-gray-500 bg-white px-4 py-2 rounded-xl border shadow-sm">
              <CalendarIcon />
              {today}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <StatCard
              title="Total Tasks"
              value={stats.total}
              change={stats.total >= 10 ? "+12%" : "+3%"}
              trend="up"
              icon={<TasksIcon />}
              gradient="from-blue-500 to-cyan-500"
            />
            <StatCard
              title="Completed"
              value={stats.completed}
              change={stats.completed > 0 ? "+8%" : "+0%"}
              trend="up"
              icon={<CheckIcon />}
              gradient="from-green-500 to-emerald-500"
            />
            <StatCard
              title="In Progress"
              value={stats.inProgress}
              change={stats.inProgress > 0 ? "-2%" : "+0%"}
              trend={stats.inProgress > 0 ? "down" : "up"}
              icon={<ClockIcon />}
              gradient="from-yellow-500 to-orange-500"
            />
            <StatCard
              title="Completion Rate"
              value={`${stats.completionRate}%`}
              change={stats.completionRate >= 50 ? "+5%" : "+1%"}
              trend="up"
              icon={<TrendIcon />}
              gradient="from-purple-500 to-pink-500"
            />
          </div>

          {/* Tasks */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl border shadow-sm p-6">
                <div className="flex items-center justify-between gap-3 mb-6">
                  <h2 className="text-base sm:text-lg font-semibold text-gray-900 truncate">
                    Task Progress Overview
                  </h2>

                  <div className="relative flex-shrink-0">
                    <select
                      className="appearance-none text-sm border border-gray-300 rounded-lg pl-3 pr-10 py-2 bg-white
                      focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    >
                      <option>This Week</option>
                      <option>This Month</option>
                      <option>This Year</option>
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
                          strokeWidth="2"
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="space-y-5">
                  <ProgressItem
                    label="Completed"
                    value={stats.completed}
                    total={stats.total}
                    color="bg-green-500"
                  />
                  <ProgressItem
                    label="In Progress"
                    value={stats.inProgress}
                    total={stats.total}
                    color="bg-yellow-500"
                  />
                  <ProgressItem
                    label="To Do"
                    value={stats.todo}
                    total={stats.total}
                    color="bg-blue-500"
                  />
                </div>
              </div>

              <TasksPanel onTasksChange={setTasks} />
            </div>

            {/* Activity Feed */}
            <div className="space-y-6">
              <ProfilePanel />

              <div className="bg-white rounded-2xl border shadow-sm p-6">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <ClockSmallIcon />
                  Recent Activity
                </h3>

                <div className="space-y-4">
                  {DUMMY_ACTIVITY.map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <div
                        className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                          item.type === "complete"
                            ? "bg-green-500"
                            : item.type === "create"
                            ? "bg-blue-500"
                            : item.type === "update"
                            ? "bg-yellow-500"
                            : "bg-purple-500"
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900 font-medium">
                          {item.action}
                        </p>
                        <p className="text-xs text-gray-600 truncate">
                          {item.task}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {item.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* status card */}
              <div className="bg-white rounded-2xl border shadow-sm p-6">
                <h3 className="font-semibold mb-3">System Status</h3>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Auth</span>
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                    Mock
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="text-gray-600">Tasks</span>
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    LocalStorage
                  </span>
                </div>
              </div>
            </div>
          </div>
        </main>
      </Container>
    </div>
  );
}

function StatCard({ title, value, change, trend, icon, gradient }) {
  return (
    <div className="bg-white rounded-2xl border shadow-sm p-4 sm:p-5 lg:p-6 transition-all">
      <div className="flex items-start justify-between mb-4">
        <div
          className={`w-10 h-10 sm:w-11 sm:h-11 lg:w-12 lg:h-12 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center text-white shadow-lg`}
        >
          {icon}
        </div>
        <span
          className={`text-xs font-medium px-2.5 py-1 rounded-full ${
            trend === "up"
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {change}
        </span>
      </div>
      <p className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">{value}</p>
      <p className="text-sm text-gray-600">{title}</p>
    </div>
  );
}

function ProgressItem({ label, value, total, color }) {
  const percentage = total > 0 ? (value / total) * 100 : 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className="text-sm font-semibold text-gray-900">
          {value}/{total}
        </span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-500 shadow-sm`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p className="text-xs text-gray-500 mt-1">
        {Math.round(percentage)}% complete
      </p>
    </div>
  );
}

function CalendarIcon() {
  return (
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
        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
      />
    </svg>
  );
}
function TasksIcon() {
  return (
    <svg
      className="w-6 h-6"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2"
      />
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg
      className="w-6 h-6"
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
  );
}
function ClockIcon() {
  return (
    <svg
      className="w-6 h-6"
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
  );
}
function TrendIcon() {
  return (
    <svg
      className="w-6 h-6"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
      />
    </svg>
  );
}
function ClockSmallIcon() {
  return (
    <svg
      className="w-5 h-5 text-gray-600"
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
  );
}

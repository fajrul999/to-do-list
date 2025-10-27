"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash, Pencil, Sun, Moon } from "lucide-react";

interface Task {
  id: number;
  text: string;
  completed: boolean;
  createdAt: string;
}

export default function TodoApp() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState("");
  const [filter, setFilter] = useState<"all" | "completed" | "pending">("all");
  const [dark, setDark] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");

  // 🔄 Load dari localStorage (hanya di browser)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("tasks");
      if (saved) setTasks(JSON.parse(saved));
      const savedTheme = localStorage.getItem("theme");
      if (savedTheme === "dark") setDark(true);
    }
  }, []);

  // 💾 Simpan ke localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("tasks", JSON.stringify(tasks));
    }
  }, [tasks]);

  // 🌓 Dark mode toggle
  useEffect(() => {
    if (typeof document !== "undefined") {
      if (dark) {
        document.documentElement.classList.add("dark");
        localStorage.setItem("theme", "dark");
      } else {
        document.documentElement.classList.remove("dark");
        localStorage.setItem("theme", "light");
      }
    }
  }, [dark]);

  // ➕ Tambah task
  const addTask = () => {
    if (!newTask.trim()) return;
    const task: Task = {
      id: Date.now(),
      text: newTask.trim(),
      completed: false,
      createdAt: new Date().toLocaleString(),
    };
    setTasks((prev) => [...prev, task]);
    setNewTask("");
  };

  // 🗑️ Hapus task
  const deleteTask = (id: number) => {
    if (confirm("Yakin ingin menghapus task ini?")) {
      setTasks((prev) => prev.filter((task) => task.id !== id));
    }
  };

  // ✅ Toggle selesai
  const toggleTask = (id: number) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  // ✏️ Edit task
  const startEditing = (id: number, text: string) => {
    setEditingId(id);
    setEditText(text);
  };

  const saveEdit = (id: number) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, text: editText.trim() || task.text } : task
      )
    );
    setEditingId(null);
    setEditText("");
  };

  // 🔍 Filter tasks
  const filteredTasks =
    filter === "completed"
      ? tasks.filter((t) => t.completed)
      : filter === "pending"
      ? tasks.filter((t) => !t.completed)
      : tasks;

  // 📊 Statistik
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const remaining = total - completed;
  const progress = total === 0 ? 0 : (completed / total) * 100;

  // 🧱 UI
  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-white p-6 transition-all duration-300">
      <div className="max-w-3xl mx-auto">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-4xl font-bold">My Tasks</h1>
            <p className="text-gray-500 dark:text-gray-400">
              Stay organized and track your daily tasks
            </p>
          </div>
          <button
            onClick={() => setDark(!dark)}
            className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 transition"
          >
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { title: "Total", value: total },
            { title: "Completed", value: completed },
            { title: "Remaining", value: remaining },
          ].map((stat) => (
            <div
              key={stat.title}
              className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 text-center"
            >
              <p className="text-sm text-gray-500">{stat.title.toUpperCase()}</p>
              <p className="text-2xl font-bold">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* PROGRESS BAR */}
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mb-6 overflow-hidden">
          <motion.div
            className="h-3 bg-blue-600 dark:bg-blue-500"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>

        {/* INPUT */}
        <div className="flex mb-6">
          <input
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTask()}
            className="flex-1 p-3 rounded-l-xl bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 focus:outline-none"
            placeholder="Add a new task..."
          />
          <button
            onClick={addTask}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 rounded-r-xl transition"
          >
            +
          </button>
        </div>

        {/* FILTER */}
        <div className="flex gap-3 mb-4">
          {(["all", "completed", "pending"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1 rounded-full text-sm font-medium transition ${
                filter === f
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 dark:bg-gray-700"
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* TASK LIST */}
        <div className="space-y-3">
          <AnimatePresence>
            {filteredTasks.map((task) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className={`flex items-center justify-between p-4 rounded-xl shadow bg-white dark:bg-gray-800 ${
                  task.completed ? "opacity-60" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                    className="w-5 h-5 accent-blue-600"
                  />
                  {editingId === task.id ? (
                    <input
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onBlur={() => saveEdit(task.id)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && saveEdit(task.id)
                      }
                      className="bg-transparent border-b border-gray-400 focus:outline-none"
                      autoFocus
                    />
                  ) : (
                    <span
                      className={`${
                        task.completed ? "line-through text-gray-500" : ""
                      }`}
                    >
                      {task.text}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">
                    {task.createdAt}
                  </span>
                  <button
                    onClick={() => startEditing(task.id, task.text)}
                    className="text-gray-400 hover:text-yellow-500"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="text-gray-400 hover:text-red-500"
                  >
                    <Trash size={16} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredTasks.length === 0 && (
            <p className="text-center text-gray-500 mt-6">
              No tasks found 💤
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

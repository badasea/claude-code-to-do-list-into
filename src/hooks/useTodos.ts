"use client";

import { useState, useEffect } from "react";
import { arrayMove } from "@dnd-kit/sortable";
import { Todo } from "@/types/todo";

const STORAGE_KEY = "todos";

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setTodos(JSON.parse(saved));
      } catch {
        // ignore malformed data
      }
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos, mounted]);

  const addTodo = (text: string, dueDate?: string) => {
    setTodos((prev) => [
      { id: crypto.randomUUID(), text, completed: false, createdAt: Date.now(), dueDate },
      ...prev,
    ]);
  };

  const toggleTodo = (id: string) =>
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));

  const deleteTodo = (id: string) =>
    setTodos((prev) => prev.filter((t) => t.id !== id));

  const editTodo = (id: string, text: string) =>
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, text } : t)));

  const changeDueDate = (id: string, date: string) =>
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, dueDate: date || undefined } : t)));

  const clearCompleted = () =>
    setTodos((prev) => prev.filter((t) => !t.completed));

  const reorderTodos = (activeId: string, overId: string) => {
    setTodos((prev) => {
      const oldIndex = prev.findIndex((t) => t.id === activeId);
      const newIndex = prev.findIndex((t) => t.id === overId);
      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  return { todos, mounted, addTodo, toggleTodo, deleteTodo, editTodo, changeDueDate, clearCompleted, reorderTodos };
}

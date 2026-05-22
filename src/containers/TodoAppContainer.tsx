"use client";

import { useState } from "react";
import { DragEndEvent } from "@dnd-kit/core";
import { useTodos } from "@/hooks/useTodos";
import { useDarkMode } from "@/hooks/useDarkMode";
import TodoApp from "@/components/TodoApp";
import { Filter } from "@/types/filter";

export default function TodoAppContainer() {
  const {
    todos,
    mounted,
    addTodo,
    toggleTodo,
    deleteTodo,
    editTodo,
    changeDueDate,
    clearCompleted,
    reorderTodos,
  } = useTodos();
  const { dark, toggleDark } = useDarkMode();

  const [input, setInput] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  if (!mounted) return null;

  const handleAdd = () => {
    const text = input.trim();
    if (!text) return;
    addTodo(text, dueDate || undefined);
    setInput("");
    setDueDate("");
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      reorderTodos(String(active.id), String(over.id));
    }
  };

  const filtered = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const activeCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.filter((t) => t.completed).length;

  return (
    <TodoApp
      todos={filtered}
      input={input}
      dueDate={dueDate}
      filter={filter}
      dark={dark}
      activeCount={activeCount}
      completedCount={completedCount}
      onInputChange={setInput}
      onDueDateChange={setDueDate}
      onAdd={handleAdd}
      onFilterChange={setFilter}
      onToggleDark={toggleDark}
      onToggle={toggleTodo}
      onDelete={deleteTodo}
      onEdit={editTodo}
      onItemDueDateChange={changeDueDate}
      onClearCompleted={clearCompleted}
      onDragEnd={handleDragEnd}
    />
  );
}

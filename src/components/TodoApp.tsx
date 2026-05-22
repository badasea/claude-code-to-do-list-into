"use client";

import { useRef } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { Todo } from "@/types/todo";
import { Filter } from "@/types/filter";
import TodoItem from "./TodoItem";

interface Props {
  todos: Todo[];
  input: string;
  dueDate: string;
  filter: Filter;
  dark: boolean;
  activeCount: number;
  completedCount: number;
  onInputChange: (value: string) => void;
  onDueDateChange: (value: string) => void;
  onAdd: () => void;
  onFilterChange: (filter: Filter) => void;
  onToggleDark: () => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, text: string) => void;
  onItemDueDateChange: (id: string, date: string) => void;
  onClearCompleted: () => void;
  onDragEnd: (event: DragEndEvent) => void;
}

const FILTER_LABELS: Record<Filter, string> = {
  all: "전체",
  active: "진행중",
  completed: "완료",
};

const EMPTY_MESSAGES: Record<Filter, string> = {
  all: "할일을 추가해보세요 ✨",
  active: "진행 중인 항목이 없습니다",
  completed: "완료된 항목이 없습니다",
};

export default function TodoApp({
  todos,
  input,
  dueDate,
  filter,
  dark,
  activeCount,
  completedCount,
  onInputChange,
  onDueDateChange,
  onAdd,
  onFilterChange,
  onToggleDark,
  onToggle,
  onDelete,
  onEdit,
  onItemDueDateChange,
  onClearCompleted,
  onDragEnd,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const handleAdd = () => {
    onAdd();
    inputRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 flex items-start justify-center pt-16 px-4 transition-colors">
      <div className="w-full max-w-lg">

        {/* 헤더 */}
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white">
              할일 목록
            </h1>
            <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">
              오늘 해야 할 일을 정리해보세요
            </p>
          </div>
          <button
            onClick={onToggleDark}
            aria-label="다크모드 전환"
            className="mt-1 p-2 rounded-xl text-gray-400 dark:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            {dark ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>
        </div>

        {/* 입력 영역 */}
        <div className="flex gap-2 mb-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="새 할일 입력..."
            className="flex-1 px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm text-gray-800 dark:text-gray-100 placeholder-gray-300 dark:placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition"
          />
          <button
            onClick={handleAdd}
            disabled={!input.trim()}
            className="px-5 py-3 rounded-xl bg-violet-600 text-white font-semibold shadow-sm hover:bg-violet-700 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
          >
            추가
          </button>
        </div>

        {/* 마감일 입력 */}
        <div className="flex items-center gap-2 mb-4 px-1">
          <svg className="w-3.5 h-3.5 text-gray-300 dark:text-gray-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => onDueDateChange(e.target.value)}
            className="text-xs text-gray-400 dark:text-gray-500 bg-transparent border-none outline-none cursor-pointer"
          />
          {dueDate && (
            <button
              onClick={() => onDueDateChange("")}
              className="text-xs text-gray-300 hover:text-gray-400 dark:text-gray-600 dark:hover:text-gray-400"
            >
              ✕
            </button>
          )}
        </div>

        {/* 필터 탭 */}
        {(todos.length > 0 || completedCount > 0) && (
          <div className="flex gap-1 mb-3 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
            {(["all", "active", "completed"] as Filter[]).map((f) => (
              <button
                key={f}
                onClick={() => onFilterChange(f)}
                className={`flex-1 py-1.5 text-sm font-medium rounded-lg transition-all ${
                  filter === f
                    ? "bg-white dark:bg-gray-700 text-violet-700 dark:text-violet-400 shadow-sm"
                    : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                }`}
              >
                {FILTER_LABELS[f]}
              </button>
            ))}
          </div>
        )}

        {/* 할일 목록 */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          {todos.length === 0 ? (
            <div className="py-16 text-center text-gray-300 dark:text-gray-600 text-sm select-none">
              {EMPTY_MESSAGES[filter]}
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              modifiers={[restrictToVerticalAxis]}
              onDragEnd={onDragEnd}
            >
              <SortableContext items={todos.map((t) => t.id)} strategy={verticalListSortingStrategy}>
                <ul>
                  {todos.map((todo, idx) => (
                    <TodoItem
                      key={todo.id}
                      todo={todo}
                      isLast={idx === todos.length - 1}
                      onToggle={onToggle}
                      onDelete={onDelete}
                      onEdit={onEdit}
                      onDueDateChange={onItemDueDateChange}
                    />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
          )}
        </div>

        {/* 푸터 */}
        {(activeCount > 0 || completedCount > 0) && (
          <div className="flex items-center justify-between mt-3 px-1 text-xs text-gray-400 dark:text-gray-500">
            <span>{activeCount}개 남음</span>
            {completedCount > 0 && (
              <button
                onClick={onClearCompleted}
                className="hover:text-red-400 transition-colors"
              >
                완료 항목 모두 삭제
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

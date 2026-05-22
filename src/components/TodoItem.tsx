"use client";

import { useState, useRef, useEffect } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Todo } from "@/types/todo";
import { getDueDateStatus, formatDueDate, dueDateColorMap } from "@/utils/dateUtils";

interface Props {
  todo: Todo;
  isLast: boolean;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, text: string) => void;
  onDueDateChange: (id: string, date: string) => void;
}

export default function TodoItem({ todo, isLast, onToggle, onDelete, onEdit, onDueDateChange }: Props) {
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);
  const editInputRef = useRef<HTMLInputElement>(null);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: todo.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 10 : undefined,
  };

  useEffect(() => {
    if (editing) editInputRef.current?.focus();
  }, [editing]);

  const submitEdit = () => {
    const trimmed = editText.trim();
    if (trimmed && trimmed !== todo.text) onEdit(todo.id, trimmed);
    else setEditText(todo.text);
    setEditing(false);
  };

  const dueDateStatus = getDueDateStatus(todo.dueDate);

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 px-4 py-3.5 group bg-white dark:bg-gray-800 transition-colors hover:bg-gray-50 dark:hover:bg-gray-750 ${
        !isLast ? "border-b border-gray-100 dark:border-gray-700" : ""
      }`}
    >
      {/* 드래그 핸들 */}
      <button
        {...attributes}
        {...listeners}
        aria-label="순서 변경"
        className="shrink-0 text-gray-200 dark:text-gray-600 hover:text-gray-400 dark:hover:text-gray-400 cursor-grab active:cursor-grabbing touch-none"
      >
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
          <circle cx="9" cy="6" r="1.5" />
          <circle cx="15" cy="6" r="1.5" />
          <circle cx="9" cy="12" r="1.5" />
          <circle cx="15" cy="12" r="1.5" />
          <circle cx="9" cy="18" r="1.5" />
          <circle cx="15" cy="18" r="1.5" />
        </svg>
      </button>

      {/* 체크박스 */}
      <button
        onClick={() => onToggle(todo.id)}
        aria-label={todo.completed ? "완료 취소" : "완료 표시"}
        className={`shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
          todo.completed
            ? "border-violet-500 bg-violet-500"
            : "border-gray-300 dark:border-gray-500 hover:border-violet-400"
        }`}
      >
        {todo.completed && (
          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>

      {/* 텍스트 / 인라인 편집 */}
      <div className="flex-1 min-w-0">
        {editing ? (
          <input
            ref={editInputRef}
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onBlur={submitEdit}
            onKeyDown={(e) => {
              if (e.key === "Enter") submitEdit();
              if (e.key === "Escape") { setEditText(todo.text); setEditing(false); }
            }}
            className="w-full text-sm bg-transparent border-b border-violet-400 outline-none text-gray-700 dark:text-gray-200 pb-0.5"
          />
        ) : (
          <div
            onDoubleClick={() => !todo.completed && setEditing(true)}
            className={`text-sm leading-snug truncate transition-all ${
              todo.completed
                ? "line-through text-gray-300 dark:text-gray-600"
                : "text-gray-700 dark:text-gray-200 cursor-text"
            }`}
            title={!todo.completed ? "더블클릭해서 편집" : undefined}
          >
            {todo.text}
          </div>
        )}

        {/* 마감일 뱃지 */}
        {todo.dueDate && !editing && dueDateStatus && (
          <span className={`text-xs ${dueDateColorMap[dueDateStatus]}`}>
            {dueDateStatus === "overdue" && "⚠ "}
            {dueDateStatus === "today" && "오늘 · "}
            {formatDueDate(todo.dueDate)}
          </span>
        )}
      </div>

      {/* 마감일 날짜 변경 */}
      <input
        type="date"
        value={todo.dueDate ?? ""}
        onChange={(e) => onDueDateChange(todo.id, e.target.value)}
        aria-label="마감일 설정"
        className="opacity-0 group-hover:opacity-100 w-0 group-hover:w-auto text-xs text-gray-400 dark:text-gray-500 bg-transparent border-none outline-none cursor-pointer transition-all"
      />

      {/* 삭제 버튼 */}
      <button
        onClick={() => onDelete(todo.id)}
        aria-label="삭제"
        className="shrink-0 opacity-0 group-hover:opacity-100 text-gray-300 dark:text-gray-600 hover:text-red-400 transition-all"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </li>
  );
}

"use client";

import { useEffect, useId, useState, type KeyboardEvent } from "react";
import { CONTROL_CLASS } from "@/components/ui/Field";
import { useApi } from "@/hooks/useQuery";
import { toErrorMessage } from "@/lib/api";
import { cn } from "@/lib/cn";
import { toQueryString } from "@/lib/navigation";
import type { EmployeeListItem, EmployeeSummary } from "@/types/api";
import { Avatar } from "./Avatar";

const SEARCH_DELAY_MS = 250;

type Props = {
  label: string;
  name: string;
  selected: EmployeeSummary | null;
  /** 候補に出さない社員(自分自身など) */
  excludeId?: number;
  error?: string;
  onSelect: (employee: EmployeeSummary | null) => void;
};

export function EmployeePicker({ label, name, selected, excludeId, error, onSelect }: Props) {
  const id = useId();
  const [text, setText] = useState("");
  const [keyword, setKeyword] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setKeyword(text.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [text]);

  const search = useApi<EmployeeListItem[]>(
    isOpen && keyword ? `/employees${toQueryString({ keyword, per_page: 10 })}` : null,
  );
  const candidates = (search.data?.data ?? []).filter(
    (employee) => employee.employee_id !== excludeId,
  );
  const isListVisible = isOpen && keyword !== "";
  const active = isListVisible ? candidates[activeIndex] : undefined;

  function handleSelect(employee: EmployeeSummary) {
    onSelect(employee);
    setText("");
    setIsOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent) {
    // 変換を確定する Enter で候補を選んでしまわないようにする。
    // Safari は確定の Enter を isComposing = false で送るため、keyCode の 229 でも見分ける
    const isConverting = event.nativeEvent.isComposing || event.keyCode === 229;
    if (isConverting || !isListVisible) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (candidates.length === 0) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((current) => (current + step + candidates.length) % candidates.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (active) handleSelect(active);
    } else if (event.key === "Escape") {
      setIsOpen(false);
    }
  }

  if (selected) {
    return (
      <div>
        <p className="mb-1 text-xs font-medium text-ink-sub">{label}</p>
        <div className="flex min-h-11 items-center gap-2.5 rounded-sm border border-line-strong px-3 py-1.5">
          <Avatar employee={selected} size="xs" />
          <p className="min-w-0 flex-1">
            <span className="font-medium">{selected.name}</span>
            <span className="ml-2 text-xs text-ink-muted">
              {selected.department.department_name}
            </span>
          </p>
          <button
            type="button"
            onClick={() => onSelect(null)}
            className="min-h-11 px-2 text-xs text-accent underline sm:min-h-8"
          >
            変更
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-ink-sub">
        {label}
      </label>
      <input
        id={id}
        name={name}
        role="combobox"
        autoComplete="off"
        aria-expanded={isListVisible}
        aria-controls={`${id}-list`}
        aria-activedescendant={active ? `${id}-${active.employee_id}` : undefined}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        placeholder="氏名で検索"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setActiveIndex(0);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        onKeyDown={handleKeyDown}
        className={CONTROL_CLASS}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-danger">
          {error}
        </p>
      )}
      <div
        className={cn(
          "absolute inset-x-0 top-full z-10 mt-1 max-h-72 overflow-y-auto rounded-sm border border-line-strong bg-surface shadow-md",
          !isListVisible && "hidden",
        )}
      >
        {candidates.length === 0 && (
          <p role="status" className="px-3 py-3 text-ink-muted">
            {search.error
              ? toErrorMessage(search.error)
              : search.isLoading
                ? "検索しています…"
                : "該当する社員が見つかりません"}
          </p>
        )}
        <ul id={`${id}-list`} role="listbox" aria-label={`${label}の候補`}>
          {candidates.map((employee, index) => (
            <li
              key={employee.employee_id}
              id={`${id}-${employee.employee_id}`}
              role="option"
              aria-selected={index === activeIndex}
              // 入力欄の blur で一覧が閉じる前に、選択を確定させる
              onMouseDown={(event) => {
                event.preventDefault();
                handleSelect(employee);
              }}
              className={cn(
                "flex min-h-11 cursor-pointer items-center gap-2.5 px-3 py-1.5 hover:bg-canvas",
                index === activeIndex && "bg-canvas",
              )}
            >
              <Avatar employee={employee} size="xs" />
              <span className="font-medium">{employee.name}</span>
              <span className="text-xs text-ink-muted">{employee.department.department_name}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

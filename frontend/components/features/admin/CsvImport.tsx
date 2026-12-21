"use client";

import { FileUp } from "lucide-react";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { Button } from "@/components/ui/Button";
import { FormError } from "@/components/ui/States";
import { ApiError, apiFetch, apiGet, toErrorMessage, type ApiResult } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { ImportJob } from "@/types/api";

const POLL_INTERVAL_MS = 1500;
/** バックエンドが1行目に要求するヘッダー */
const CSV_HEADER =
  "employee_code,name,name_kana,email,tel,hire_date,department_id,position_id,employment_type_id,seat_id";

export function CsvImport({ onCompleted }: { onCompleted: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [job, setJob] = useState<ImportJob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isRunning = isUploading || job?.status === "processing";

  // 取込は非同期で進むため、終わるまで結果を聞きに行く
  useEffect(() => {
    if (job?.status !== "processing") return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const { data } = await apiGet<ImportJob>(
          `/employees/import/${encodeURIComponent(job.job_id)}`,
          controller.signal,
        );
        if (controller.signal.aborted) return;
        setJob(data);
        if (data.status !== "processing") onCompleted();
      } catch (pollError) {
        if (controller.signal.aborted) return;
        // 一時的な通信断では諦めず、次の間隔でもう一度聞く
        if (pollError instanceof ApiError && (pollError.status === 0 || pollError.status >= 500)) {
          setJob({ ...job });
          return;
        }
        setJob(null);
        setError(toErrorMessage(pollError));
      }
    }, POLL_INTERVAL_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [job, onCompleted]);

  function handleSelect(selected: File | undefined) {
    if (!selected || isRunning) return;
    setFile(selected);
    setJob(null);
    setError(null);
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setIsDragging(false);
    handleSelect(event.dataTransfer.files[0]);
  }

  async function handleImport() {
    if (!file || isRunning) return;
    setIsUploading(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await apiFetch("/employees/import", { method: "POST", body });
      const { data }: ApiResult<ImportJob> = await response.json();
      setJob(data);
      setFile(null);
    } catch (uploadError) {
      setError(toErrorMessage(uploadError));
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <section aria-label="CSVの一括取込" className="flex flex-col gap-3">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "flex flex-col items-center gap-2 rounded-md border-2 border-dashed px-4 py-6 text-center transition-colors duration-150",
          isDragging ? "border-accent bg-accent-soft" : "border-line-strong",
        )}
      >
        <FileUp size={24} aria-hidden className="text-ink-muted" />
        <p className="font-medium">
          {file ? file.name : "社員を一括登録するCSVをここにドロップ"}
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          aria-label="取り込むCSVファイル"
          className="hidden"
          onChange={(event) => {
            handleSelect(event.target.files?.[0]);
            // 同じファイルを直して選び直しても change が起きるようにする
            event.target.value = "";
          }}
        />
        <div className="flex flex-wrap justify-center gap-2">
          <Button size="sm" onClick={() => inputRef.current?.click()} disabled={isRunning}>
            {file ? "別のファイルを選ぶ" : "ファイルを選ぶ"}
          </Button>
          {file && (
            <Button size="sm" variant="primary" onClick={handleImport} disabled={isRunning}>
              {isUploading ? "送信しています…" : "取り込む"}
            </Button>
          )}
        </div>
        <details className="max-w-full text-xs text-ink-muted">
          <summary className="cursor-pointer py-1">CSVの形式</summary>
          <p className="mt-1">
            UTF-8、最大10,000行。登録済みの社員番号の行は更新されず、エラーになります。1行目は次のとおりにしてください。
          </p>
          <code className="mt-1 block text-left break-all">{CSV_HEADER}</code>
        </details>
      </div>
      <FormError message={error} />
      {job && <ImportResult job={job} />}
    </section>
  );
}

function ImportResult({ job }: { job: ImportJob }) {
  if (job.status === "processing") {
    return (
      <p role="status" className="rounded-sm bg-accent-soft px-3 py-2 text-accent">
        {job.total_rows}行を取り込んでいます…
      </p>
    );
  }

  const errors = job.errors ?? [];
  const hasProblem = job.status === "failed" || errors.length > 0;
  return (
    <div
      role="status"
      className={cn(
        "rounded-sm px-3 py-2",
        hasProblem ? "bg-warn-soft text-warn" : "bg-success-soft text-success",
      )}
    >
      <p className="font-medium">
        {job.status === "failed" ? "取込に失敗しました。" : "取込が終わりました。"}
        成功{job.success_rows ?? 0}行、エラー{job.error_rows ?? 0}行
      </p>
      {errors.length > 0 && (
        <>
          <p className="mt-1 text-xs">行番号は、1行目の見出しを除いて数えています。</p>
          <ul className="mt-1 max-h-40 overflow-y-auto">
            {errors.map((item) => (
              <li key={item.row}>
                {item.row}行目：{item.reason}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

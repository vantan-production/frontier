"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField, TextField } from "@/components/ui/Field";
import { FormError } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { useForm } from "@/hooks/useForm";
import type { Masters } from "@/hooks/useMasters";
import { apiSend } from "@/lib/api";
import { formatPeriod } from "@/lib/format";
import { maxLength, requireValue } from "@/lib/validation";
import type { EmployeeDetail } from "@/types/api";
import { LinkedItem } from "./LinkedItem";

type Props = { employee: EmployeeDetail; masters: Masters; onChanged: () => void };

export function ProjectEditor({ employee, masters, onChanged }: Props) {
  const showToast = useToast();
  const basePath = `/employees/${employee.employee_id}/projects`;
  const linkedIds = new Set(employee.projects.map((project) => project.project_id));

  const { field, reset, handleSubmit, isPending, formError } = useForm({
    initial: { project_id: "", role_in_project: "", start_date: "", end_date: "" },
    validate: (values) => ({
      project_id: requireValue(values.project_id, "プロジェクトを選んでください"),
      role_in_project: maxLength(values.role_in_project, 100, "担当役割"),
      end_date:
        values.start_date && values.end_date && values.start_date > values.end_date
          ? "離任日は参画日以降にしてください"
          : undefined,
    }),
    onSubmit: async (values) => {
      await apiSend("POST", basePath, {
        project_id: Number(values.project_id),
        role_in_project: values.role_in_project.trim() || null,
        start_date: values.start_date || null,
        end_date: values.end_date || null,
      });
      showToast("担当プロジェクトを追加しました");
      reset();
      onChanged();
    },
  });

  return (
    <Card title="担当プロジェクト">
      <ul className="mb-4 divide-y divide-line">
        {employee.projects.map((project) => (
          <LinkedItem
            key={project.project_id}
            name={project.project_name}
            path={`${basePath}/${project.project_id}`}
            onRemoved={onChanged}
          >
            <span className="text-xs text-ink-muted">
              {[project.role_in_project, formatPeriod(project.start_date, project.end_date)]
                .filter(Boolean)
                .join(" ・ ")}
            </span>
          </LinkedItem>
        ))}
      </ul>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
        <div className="grid items-start gap-3 sm:grid-cols-2">
          <SelectField label="追加するプロジェクト" field={field("project_id")}>
            <option value="">選んでください</option>
            {masters.projects
              .filter((project) => !linkedIds.has(project.project_id))
              .map((project) => (
                <option key={project.project_id} value={project.project_id}>
                  {project.project_name}
                </option>
              ))}
          </SelectField>
          <TextField
            label="担当役割"
            placeholder="フロントエンド担当"
            field={field("role_in_project")}
          />
          <TextField label="参画日" type="date" field={field("start_date")} />
          <TextField
            label="離任日"
            type="date"
            hint="継続中なら空欄にします"
            field={field("end_date")}
          />
        </div>
        <FormError message={formError} />
        <Button type="submit" disabled={isPending} className="self-end">
          プロジェクトを追加する
        </Button>
      </form>
    </Card>
  );
}

"use client";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CONTROL_CLASS, SelectField, TextField } from "@/components/ui/Field";
import { FormError } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { useAction } from "@/hooks/useAction";
import { useForm } from "@/hooks/useForm";
import type { Masters } from "@/hooks/useMasters";
import { apiSend } from "@/lib/api";
import { PROFICIENCY_LABEL } from "@/lib/labels";
import { requireValue } from "@/lib/validation";
import type { EmployeeDetail, EmployeeSkill } from "@/types/api";
import { LinkedItem } from "./LinkedItem";

type Props = { employee: EmployeeDetail; masters: Masters; onChanged: () => void };

/** DB の NUMERIC(4,1) に合わせ、0〜999.9 の小数第1位までを受け付ける */
function validateYears(value: string) {
  return value === "" || /^\d{1,3}(\.\d)?$/.test(value)
    ? undefined
    : "0〜999.9の数字で入力してください";
}

const proficiencyOptions = Object.entries(PROFICIENCY_LABEL).map(([value, label]) => (
  <option key={value} value={value}>
    {label}
  </option>
));

export function SkillEditor({ employee, masters, onChanged }: Props) {
  const showToast = useToast();
  const basePath = `/employees/${employee.employee_id}/skills`;
  const linkedIds = new Set(employee.skills.map((skill) => skill.skill_id));

  const { field, reset, handleSubmit, isPending, formError } = useForm({
    initial: { skill_id: "", proficiency: "1", experience_years: "" },
    validate: (values) => ({
      skill_id: requireValue(values.skill_id, "スキルを選んでください"),
      experience_years: validateYears(values.experience_years),
    }),
    onSubmit: async (values) => {
      await apiSend("POST", basePath, {
        skill_id: Number(values.skill_id),
        proficiency: Number(values.proficiency),
        experience_years: values.experience_years ? Number(values.experience_years) : null,
      });
      showToast("スキルを追加しました");
      reset();
      onChanged();
    },
  });

  return (
    <Card title="スキル">
      <ul className="mb-4 divide-y divide-line">
        {employee.skills.map((skill) => (
          <LinkedItem
            key={skill.skill_id}
            name={skill.skill_name}
            path={`${basePath}/${skill.skill_id}`}
            onRemoved={onChanged}
          >
            <ProficiencySelect
              skill={skill}
              path={`${basePath}/${skill.skill_id}`}
              onChanged={onChanged}
            />
          </LinkedItem>
        ))}
      </ul>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
        <div className="grid items-start gap-3 sm:grid-cols-3">
          <SelectField label="追加するスキル" field={field("skill_id")}>
            <option value="">選んでください</option>
            {masters.skills
              .filter((skill) => !linkedIds.has(skill.skill_id))
              .map((skill) => (
                <option key={skill.skill_id} value={skill.skill_id}>
                  {skill.skill_name}
                </option>
              ))}
          </SelectField>
          <SelectField label="習熟度" field={field("proficiency")}>
            {proficiencyOptions}
          </SelectField>
          <TextField
            label="経験年数"
            inputMode="decimal"
            placeholder="5.5"
            field={field("experience_years")}
          />
        </div>
        <FormError message={formError} />
        <Button type="submit" disabled={isPending} className="self-end">
          スキルを追加する
        </Button>
      </form>
    </Card>
  );
}

type ProficiencySelectProps = { skill: EmployeeSkill; path: string; onChanged: () => void };

function ProficiencySelect({ skill, path, onChanged }: ProficiencySelectProps) {
  const showToast = useToast();
  const { run: handleChange, isPending } = useAction(async (proficiency: number) => {
    // 経験年数を省くと null で上書きされるため、今の値も一緒に送る
    await apiSend("PATCH", path, { proficiency, experience_years: skill.experience_years });
    showToast(`「${skill.skill_name}」の習熟度を変更しました`);
    onChanged();
  });

  return (
    <span className="mt-1 flex items-center gap-2 text-xs text-ink-muted">
      <select
        aria-label={`${skill.skill_name}の習熟度`}
        value={skill.proficiency}
        disabled={isPending}
        onChange={(event) => handleChange(Number(event.target.value))}
        className={`${CONTROL_CLASS} max-w-28`}
      >
        {proficiencyOptions}
      </select>
      {skill.experience_years !== null && `経験${skill.experience_years}年`}
    </span>
  );
}

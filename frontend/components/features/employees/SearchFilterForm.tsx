"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { SelectField, TextField } from "@/components/ui/Field";
import { ErrorState } from "@/components/ui/States";
import { useMasters } from "@/hooks/useMasters";
import { useQuery } from "@/hooks/useQuery";
import { cn } from "@/lib/cn";
import { loadSiteFloors } from "@/lib/seats";
import { FILTER_KEYS, type SearchFilters } from "./searchParams";

type Props = {
  initialFilters: SearchFilters;
  onApply: (filters: SearchFilters) => void;
};

export function SearchFilterForm({ initialFilters, onApply }: Props) {
  const [filters, setFilters] = useState(initialFilters);
  const masters = useMasters();
  const siteFloors = useQuery("site-floors", loadSiteFloors);

  const selectedSkills = filters.skill_id ? filters.skill_id.split(",") : [];

  function setFilter(key: keyof SearchFilters, value: string) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function bind(key: keyof SearchFilters) {
    return {
      name: key,
      value: filters[key],
      onChange: (value: string) => setFilter(key, value),
      onBlur: () => {},
    };
  }

  function toggleSkill(id: string) {
    const next = selectedSkills.includes(id)
      ? selectedSkills.filter((skillId) => skillId !== id)
      : [...selectedSkills, id];
    setFilter("skill_id", next.join(","));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply({
      ...filters,
      // フロアは拠点を含んでいるので、両方を条件にして食い違わせない
      site_id: filters.floor_id ? "" : filters.site_id,
      skill_match: selectedSkills.length > 1 ? filters.skill_match : "",
    });
  }

  function handleReset() {
    const empty = Object.fromEntries(FILTER_KEYS.map((key) => [key, ""])) as SearchFilters;
    // まだ検索していないと URL が変わらずフォームも作り直されないため、ここでも空にする
    setFilters(empty);
    onApply(empty);
  }

  if (masters.error) return <ErrorState error={masters.error} onRetry={masters.reload} />;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <h2 className="font-bold">絞り込み</h2>
      <TextField label="キーワード" placeholder="氏名・趣味・自己PR" field={bind("keyword")} />
      <SelectField label="所属部署" field={bind("department_id")}>
        <option value="">すべての部署</option>
        {masters.data?.departments.map((department) => (
          <option key={department.department_id} value={department.department_id}>
            {department.department_name}
          </option>
        ))}
      </SelectField>
      <SelectField label="役職" field={bind("position_id")}>
        <option value="">すべての役職</option>
        {masters.data?.positions.map((position) => (
          <option key={position.position_id} value={position.position_id}>
            {position.position_name}
          </option>
        ))}
      </SelectField>
      <fieldset>
        <legend className="mb-1.5 text-xs font-medium text-ink-sub">スキル</legend>
        <div className="flex flex-wrap gap-1.5">
          {masters.data?.skills.map((skill) => {
            const id = String(skill.skill_id);
            const isSelected = selectedSkills.includes(id);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => toggleSkill(id)}
                className={cn(
                  "min-h-11 rounded-full border px-3 text-xs transition-colors duration-150 lg:min-h-7",
                  isSelected
                    ? "border-accent bg-accent-soft font-medium text-accent"
                    : "border-line-strong bg-surface text-ink-sub hover:border-ink-muted",
                )}
              >
                {skill.skill_name}
              </button>
            );
          })}
        </div>
        {selectedSkills.length > 1 && (
          <div className="mt-2">
            <SelectField label="スキルの組み合わせ" field={bind("skill_match")}>
              <option value="">すべて持っている</option>
              <option value="or">どれかを持っている</option>
            </SelectField>
          </div>
        )}
      </fieldset>
      <SelectField label="資格" field={bind("certification_id")}>
        <option value="">指定なし</option>
        {masters.data?.certifications.map((certification) => (
          <option key={certification.certification_id} value={certification.certification_id}>
            {certification.certification_name}
          </option>
        ))}
      </SelectField>
      <SelectField label="担当プロジェクト" field={bind("project_id")}>
        <option value="">指定なし</option>
        {masters.data?.projects.map((project) => (
          <option key={project.project_id} value={project.project_id}>
            {project.project_name}
          </option>
        ))}
      </SelectField>
      <SelectField label="フロア" field={bind("floor_id")}>
        <option value="">すべてのフロア</option>
        {siteFloors.data?.map(({ site, floors }) => (
          <optgroup key={site.site_id} label={site.site_name}>
            {floors.map((floor) => (
              <option key={floor.floor_id} value={floor.floor_id}>
                {site.site_name} {floor.floor_name}
              </option>
            ))}
          </optgroup>
        ))}
      </SelectField>
      <SelectField label="雇用形態" field={bind("employment_type_id")}>
        <option value="">すべての雇用形態</option>
        {masters.data?.employmentTypes.map((type) => (
          <option key={type.employment_type_id} value={type.employment_type_id}>
            {type.employment_type_name}
          </option>
        ))}
      </SelectField>
      <SelectField label="並び順" field={bind("sort")}>
        <option value="">社員番号順</option>
        <option value="name">氏名順</option>
        <option value="department_id">部署順</option>
        <option value="hire_date">入社日が古い順</option>
        <option value="-hire_date">入社日が新しい順</option>
      </SelectField>
      <div className="flex flex-col gap-2">
        <Button type="submit" variant="primary">
          検索する
        </Button>
        <Button onClick={handleReset}>リセット</Button>
      </div>
    </form>
  );
}

import { formatDate, formatPeriod } from "@/lib/format";
import { PROFICIENCY_LABEL } from "@/lib/labels";
import type { EmployeeCertification, EmployeeProject, EmployeeSkill } from "@/types/api";

function NoItem() {
  return <p className="text-ink-muted">まだ登録されていません。</p>;
}

export function SkillList({ skills }: { skills: EmployeeSkill[] }) {
  if (skills.length === 0) return <NoItem />;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {skills.map((skill) => (
        <li
          key={skill.skill_id}
          className="rounded-sm bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent"
        >
          {skill.skill_name}
          <span className="ml-1.5 font-normal">
            {PROFICIENCY_LABEL[skill.proficiency]}
            {skill.experience_years !== null && ` ${skill.experience_years}年`}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function CertificationList({ certifications }: { certifications: EmployeeCertification[] }) {
  if (certifications.length === 0) return <NoItem />;
  return (
    <ul className="flex flex-col gap-1">
      {certifications.map((certification) => (
        <li key={certification.certification_id}>
          {certification.certification_name}
          <span className="ml-2 text-xs text-ink-muted">
            {formatDate(certification.acquire_date)}取得
          </span>
        </li>
      ))}
    </ul>
  );
}

export function ProjectList({ projects }: { projects: EmployeeProject[] }) {
  if (projects.length === 0) return <NoItem />;
  return (
    <ul className="flex flex-col gap-3">
      {projects.map((project) => (
        <li key={project.project_id}>
          <p className="font-medium">{project.project_name}</p>
          <p className="text-xs text-ink-muted">
            {[project.role_in_project, formatPeriod(project.start_date, project.end_date)]
              .filter(Boolean)
              .join(" ・ ")}
          </p>
        </li>
      ))}
    </ul>
  );
}

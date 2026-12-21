"use client";

import { apiGet } from "@/lib/api";
import type {
  Certification,
  Department,
  EmploymentType,
  Position,
  Project,
  Skill,
} from "@/types/api";
import { useQuery } from "./useQuery";

async function loadMasters(signal: AbortSignal) {
  const [departments, positions, employmentTypes, skills, certifications, projects] =
    await Promise.all([
      apiGet<Department[]>("/departments", signal),
      apiGet<Position[]>("/positions", signal),
      apiGet<EmploymentType[]>("/employment-types", signal),
      apiGet<Skill[]>("/skills", signal),
      apiGet<Certification[]>("/certifications", signal),
      apiGet<Project[]>("/projects", signal),
    ]);
  return {
    departments: departments.data,
    positions: positions.data,
    employmentTypes: employmentTypes.data,
    skills: skills.data,
    certifications: certifications.data,
    projects: projects.data,
  };
}

export type Masters = Awaited<ReturnType<typeof loadMasters>>;

export function useMasters() {
  return useQuery("masters", loadMasters);
}

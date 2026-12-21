"use client";

import { HeartHandshake, MapPin } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useMe } from "@/components/features/auth/AuthProvider";
import { buttonClass } from "@/components/ui/Button";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { useApi } from "@/hooks/useQuery";
import { formatDate } from "@/lib/format";
import type { EmployeeDetail } from "@/types/api";
import { Avatar } from "./Avatar";
import { CertificationList, ProjectList, SkillList } from "./CareerLists";

export function EmployeeProfile({ employeeId }: { employeeId: string }) {
  const { data, error, reload } = useApi<EmployeeDetail>(
    `/employees/${encodeURIComponent(employeeId)}`,
  );

  if (error) {
    return (
      <div className="p-4 pt-14">
        <ErrorState error={error} onRetry={reload} />
      </div>
    );
  }
  if (!data) return <LoadingState />;
  return <ProfileContent employee={data.data} />;
}

function ProfileContent({ employee }: { employee: EmployeeDetail }) {
  const { me } = useMe();
  const { department, position, seat } = employee;
  const isMe = me.employee_id === employee.employee_id;
  const isActive = employee.status === 1;

  return (
    <article>
      <header className="flex flex-col items-center gap-2 border-b border-line px-5 pt-7 pb-5 text-center">
        <Avatar employee={employee} size="lg" />
        <h1 className="text-lg font-bold">{employee.name}</h1>
        {employee.name_kana && <p className="text-xs text-ink-muted">{employee.name_kana}</p>}
        <p className="text-ink-sub">
          {[position?.position_name, department.department_name].filter(Boolean).join(" ・ ")}
        </p>
        {!isActive && (
          <p className="rounded-full bg-warn-soft px-3 py-0.5 text-xs font-medium text-warn">退職</p>
        )}
        <div className="mt-1 flex flex-wrap justify-center gap-2">
          {seat && (
            <Link
              href={`/floor-map?site=${seat.site.site_id}&floor=${seat.floor.floor_id}&seat=${seat.seat_id}`}
              className={buttonClass("primary", "sm")}
            >
              <MapPin size={14} aria-hidden />
              座席を確認
            </Link>
          )}
          {isActive && !isMe && (
            <Link
              href={`/thanks?to=${employee.employee_id}`}
              className={buttonClass("secondary", "sm")}
            >
              <HeartHandshake size={14} aria-hidden />
              サンクスを送る
            </Link>
          )}
        </div>
      </header>

      <div className="flex flex-col gap-6 p-5">
        <Section title="基本情報">
          <dl className="divide-y divide-line">
            <InfoRow label="社員番号">{employee.employee_code}</InfoRow>
            <InfoRow label="所属">{department.department_name}</InfoRow>
            <InfoRow label="役職">{position?.position_name ?? "未設定"}</InfoRow>
            <InfoRow label="雇用形態">{employee.employment_type.employment_type_name}</InfoRow>
            <InfoRow label="入社日">{formatDate(employee.hire_date)}</InfoRow>
            <InfoRow label="座席">
              {seat
                ? `${seat.site.site_name} ${seat.floor.floor_name} ・ ${seat.seat_number}`
                : "未登録"}
            </InfoRow>
            {/* email と tel は、本人か管理者が見るときだけ API が返す */}
            {employee.email && <InfoRow label="メール">{employee.email}</InfoRow>}
            {employee.tel && <InfoRow label="電話">{employee.tel}</InfoRow>}
          </dl>
        </Section>
        <Section title="スキル">
          <SkillList skills={employee.skills} />
        </Section>
        <Section title="資格">
          <CertificationList certifications={employee.certifications} />
        </Section>
        <Section title="自己PR・趣味">
          <p className="whitespace-pre-wrap text-ink-sub">
            {employee.self_pr || "自己PRはまだ登録されていません。"}
          </p>
          {employee.hobby && <p className="mt-2 text-ink-sub">趣味：{employee.hobby}</p>}
        </Section>
        <Section title="担当プロジェクト">
          <ProjectList projects={employee.projects} />
        </Section>
      </div>
    </article>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-xs font-bold text-ink-muted">{title}</h2>
      {children}
    </section>
  );
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3 py-1.5">
      <dt className="w-18 shrink-0 text-ink-muted">{label}</dt>
      <dd className="min-w-0 font-medium break-words">{children}</dd>
    </div>
  );
}

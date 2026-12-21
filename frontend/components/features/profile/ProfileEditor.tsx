"use client";

import Link from "next/link";
import { useMe } from "@/components/features/auth/AuthProvider";
import { Avatar } from "@/components/features/employees/Avatar";
import {
  CertificationList,
  ProjectList,
  SkillList,
} from "@/components/features/employees/CareerLists";
import { Button, buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { FormError } from "@/components/ui/States";
import { useToast } from "@/components/ui/Toast";
import { useForm } from "@/hooks/useForm";
import { apiSend } from "@/lib/api";
import { maxLength } from "@/lib/validation";
import type { EmployeeDetail } from "@/types/api";
import { PasswordForm } from "./PasswordForm";

export function ProfileEditor() {
  const { me } = useMe();
  return (
    <>
      <PageHeader
        title="マイページ"
        description="趣味と自己PRは自分で更新できます。それ以外の基本情報は変更申請が必要です"
      />
      <div className="flex flex-col gap-4">
        <Card>
          <div className="mb-5 flex flex-wrap items-center gap-4">
            <Avatar employee={me} size="lg" />
            <div className="min-w-48 flex-1">
              <p className="text-base font-bold">{me.name}</p>
              <p className="text-ink-sub">
                {[me.position?.position_name, me.department.department_name]
                  .filter(Boolean)
                  .join(" ・ ")}
              </p>
              <p className="text-xs break-words text-ink-muted">
                {[me.employee_code, me.email, me.tel].filter(Boolean).join(" ・ ")}
              </p>
            </div>
            <Link href="/requests" className={buttonClass("secondary", "sm")}>
              基本情報の変更を申請
            </Link>
          </div>
          <SelfIntroductionForm me={me} />
        </Card>
        <Card title="スキル・資格・担当プロジェクト">
          <p className="mb-4 text-ink-muted">この内容は管理者が登録しています。</p>
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <h3 className="mb-2 text-xs font-bold text-ink-muted">スキル</h3>
              <SkillList skills={me.skills} />
            </div>
            <div>
              <h3 className="mb-2 text-xs font-bold text-ink-muted">資格</h3>
              <CertificationList certifications={me.certifications} />
            </div>
            <div>
              <h3 className="mb-2 text-xs font-bold text-ink-muted">担当プロジェクト</h3>
              <ProjectList projects={me.projects} />
            </div>
          </div>
        </Card>
        <PasswordForm />
      </div>
    </>
  );
}

function SelfIntroductionForm({ me }: { me: EmployeeDetail }) {
  const { reload } = useMe();
  const showToast = useToast();
  const saved = { hobby: me.hobby ?? "", self_pr: me.self_pr ?? "" };

  const { values, field, reset, handleSubmit, isPending, formError } = useForm({
    initial: saved,
    validate: (current) => ({
      hobby: maxLength(current.hobby, 255, "趣味"),
      self_pr: maxLength(current.self_pr, 2000, "自己PR"),
    }),
    onSubmit: async (current) => {
      await apiSend("PATCH", "/me/profile", current);
      reload();
      showToast("プロフィールを保存しました");
    },
  });
  const isDirty = values.hobby !== saved.hobby || values.self_pr !== saved.self_pr;

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <TextAreaField label="自己PR" field={field("self_pr")} rows={5} />
      <TextField label="趣味" field={field("hobby")} placeholder="例：登山、写真撮影" />
      <FormError message={formError} />
      <div className="flex justify-end gap-2">
        <Button onClick={() => reset(saved)} disabled={!isDirty || isPending}>
          変更を取り消す
        </Button>
        <Button type="submit" variant="primary" disabled={!isDirty || isPending}>
          {isPending ? "保存しています…" : "保存する"}
        </Button>
      </div>
    </form>
  );
}

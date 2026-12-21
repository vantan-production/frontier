import { EmployeePanel } from "@/components/features/employees/EmployeePanel";

/** 一覧や座席図からリンクで開いたときは、元の画面に重ねて表示する */
export default async function EmployeePanelPage({ params }: PageProps<"/employees/[id]">) {
  const { id } = await params;
  return <EmployeePanel employeeId={id} />;
}

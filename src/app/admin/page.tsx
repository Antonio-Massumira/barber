import { Suspense } from "react";
import { redirect } from "next/navigation";
import AdminDashboard from "@/components/admin-dashboard";
import { isAdminAuthenticated } from "@/lib/admin-auth";

async function ProtectedDashboard() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }
  return <AdminDashboard />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={<main className="admin-login-page">A verificar sessão...</main>}>
      <ProtectedDashboard />
    </Suspense>
  );
}

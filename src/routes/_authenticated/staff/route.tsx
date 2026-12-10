import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, LogOut, ShieldCheck, Truck } from "lucide-react";
import { CellZLogo } from "@/components/sellmyphone/cellz-logo";
import { getStaffSession } from "@/lib/staff.functions";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/staff")({
  beforeLoad: async () => {
    const staff = await getStaffSession();
    if (staff.vendorStatus === "suspended") {
      await supabase.auth.signOut();
      throw redirect({ to: "/staff-login", search: { reason: "suspended" } });
    }
    return { staff };
  },
  component: StaffLayout,
});

function StaffLayout() {
  const { staff, queryClient } = Route.useRouteContext();
  const navigate = useNavigate();
  const destination = staff.role === "admin" ? "/staff/admin" : "/staff/vendor";
  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/staff-login", replace: true });
  };
  return (
    <div className="staff-app">
      <header className="staff-header">
        <div className="staff-header-inner">
          <Link to={destination} className="wordmark" aria-label="CellZ staff dashboard">
            <CellZLogo />
          </Link>
          <span className="staff-divider" />
          <span className="staff-role-label">
            {staff.role === "admin" ? <ShieldCheck size={16} /> : <Truck size={16} />}
            {staff.role === "admin" ? "Master Admin" : "Vendor"} · {staff.username}
          </span>
          <Button variant="outline" size="sm" onClick={signOut} className="ml-auto">
            <LogOut /> Sign out
          </Button>
        </div>
      </header>
      <nav className="staff-subnav" aria-label="Staff navigation">
        <Link
          to={destination}
          activeOptions={{ exact: true }}
          activeProps={{ className: "active" }}
        >
          <LayoutDashboard size={16} /> Dashboard
        </Link>
        {staff.role === "vendor" && (
          <Link
            to="/staff/vendor"
            search={{ view: "completed" }}
            activeProps={{ className: "active" }}
          >
            <Truck size={16} /> Completed pickups
          </Link>
        )}
      </nav>
      <Outlet />
    </div>
  );
}

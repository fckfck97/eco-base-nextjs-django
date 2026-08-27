"use client";

import { Navigate } from "@/lib/router";
import SideNav from "@/components/dashboard/Sidebar";
import { useAuth } from "@/context/AuthContext";

function DashboardUserOrder() {
  const { isAuthenticated } = useAuth();

    if (!isAuthenticated) return <Navigate to="/" />;
    
    return (
      <SideNav>
        <div className="container mx-auto px-4 sm:px-8">
          <h1 className="text-xl font-bold text-ink">
            Total de Ventas
          </h1>
          <div className="mt-8"></div>
        </div>
      </SideNav>
    );
  } 

export default DashboardUserOrder;

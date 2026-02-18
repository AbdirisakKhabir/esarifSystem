import type { Metadata } from "next";
import React from "react";
import PageBreadCrumb from "@/components/common/PageBreadCrumb";
import DashboardMetrics from "@/components/dashboard/DashboardMetrics";
import RecentMembers from "@/components/dashboard/RecentMembers";
import RecentPayments from "@/components/dashboard/RecentPayments";
import PaymentsByStatus from "@/components/dashboard/PaymentsByStatus";

export const metadata: Metadata = {
  title: "E-Sarif App | Dashboard",
  description: "E-Sarif App - Your Trusted Money Exchange Partner",
};

export default function DashboardPage() {
  return (
    <div>
      <PageBreadCrumb pageTitle="Dashboard" />
      <div className="grid grid-cols-12 gap-4 md:gap-6">
        <div className="col-span-12 space-y-6">
          <DashboardMetrics />
        </div>

        <div className="col-span-12 lg:col-span-7">
          <RecentMembers />
        </div>

        <div className="col-span-12 lg:col-span-5">
          <RecentPayments />
        </div>

        <div className="col-span-12">
          <PaymentsByStatus />
        </div>
      </div>
    </div>
  );
}

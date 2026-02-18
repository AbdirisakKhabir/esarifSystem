"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Badge from "../ui/badge/Badge";
import {
  GroupIcon,
  UserCircleIcon,
  PieChartIcon,
  LockIcon,
} from "@/icons";
import { authFetch } from "@/lib/api";

type DashboardCounts = {
  users: number;
  roles: number;
  members: number;
  payments: number;
  totalPaymentsAmount: number;
};

const metricCards: {
  key: keyof DashboardCounts;
  label: string;
  icon: React.ReactNode;
  href: string;
  color: "primary" | "success" | "info" | "warning" | "error";
  format?: "number" | "currency";
}[] = [
  { key: "users", label: "Users", icon: <GroupIcon className="size-6" />, href: "/users", color: "primary" },
  { key: "roles", label: "Roles", icon: <LockIcon className="size-6" />, href: "/roles", color: "info" },
  { key: "members", label: "Members", icon: <UserCircleIcon className="size-6" />, href: "/members", color: "success" },
  { key: "payments", label: "Payments", icon: <PieChartIcon className="size-6" />, href: "/payments", color: "warning" },
  { key: "totalPaymentsAmount", label: "Total Revenue", icon: <PieChartIcon className="size-6" />, href: "/payments", color: "primary", format: "currency" },
];

export default function DashboardMetrics() {
  const [counts, setCounts] = useState<DashboardCounts | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authFetch("/api/dashboard")
      .then((res) => res.ok ? res.json() : null)
      .then((data) => {
        if (data?.counts) setCounts(data.counts);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 md:gap-6">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/5 md:p-6 animate-pulse"
          >
            <div className="h-12 w-12 rounded-xl bg-gray-200 dark:bg-gray-800" />
            <div className="mt-5 h-4 w-24 rounded bg-gray-200 dark:bg-gray-800" />
            <div className="mt-2 h-8 w-16 rounded bg-gray-200 dark:bg-gray-800" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 md:gap-6">
      {metricCards.map(({ key, label, icon, href, color, format }) => {
        const value = counts?.[key] ?? 0;
        const displayValue = format === "currency"
          ? `$${Number(value).toLocaleString("en-US", { minimumFractionDigits: 2 })}`
          : value;
        return (
          <Link key={key} href={href}>
            <div className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-brand-200 hover:shadow-sm dark:border-gray-800 dark:bg-white/5 dark:hover:border-brand-500/30 md:p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-white/90">
                {icon}
              </div>
              <div className="mt-5 flex items-end justify-between">
                <div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">{label}</span>
                  <h4 className="mt-2 text-title-sm font-bold text-gray-800 dark:text-white/90">
                    {displayValue}
                  </h4>
                </div>
                <Badge variant="light" color={color} size="sm">
                  View
                </Badge>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

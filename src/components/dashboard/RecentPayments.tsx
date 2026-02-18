"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "../ui/table";
import Badge from "../ui/badge/Badge";
import { authFetch } from "@/lib/api";

type PaymentItem = {
  id: number;
  amount: number;
  date: string;
  status: string;
  member: { name: string; username: string };
};

const STATUS_COLOR: Record<string, "success" | "warning" | "error" | "info"> = {
  Pending: "warning",
  Completed: "success",
  Failed: "error",
  Refunded: "info",
};

export default function RecentPayments() {
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authFetch("/api/dashboard")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.recentPayments) setPayments(data.recentPayments);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white px-4 pb-3 pt-4 dark:border-gray-800 dark:bg-white/5 sm:px-6">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
          Recent Payments
        </h3>
        <Link
          href="/payments"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-gray-200"
        >
          See all
        </Link>
      </div>
      <div className="max-w-full overflow-x-auto">
        <Table>
          <TableHeader className="border-y border-gray-100 dark:border-gray-800">
            <TableRow>
              <TableCell isHeader className="py-3 text-left text-xs font-medium uppercase text-gray-500 dark:text-gray-400">
                Member
              </TableCell>
              <TableCell isHeader className="py-3 text-center text-xs font-medium uppercase text-gray-500 dark:text-gray-400">
                Amount
              </TableCell>
              <TableCell isHeader className="py-3 text-center text-xs font-medium uppercase text-gray-500 dark:text-gray-400">
                Date
              </TableCell>
              <TableCell isHeader className="py-3 text-left text-xs font-medium uppercase text-gray-500 dark:text-gray-400">
                Status
              </TableCell>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="py-8 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
                    <span className="text-sm text-gray-500">Loading...</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : payments.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-8 text-center text-sm text-gray-500">
                  No payments yet.
                </TableCell>
              </TableRow>
            ) : (
              payments.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="py-3">
                    <div>
                      <p className="font-medium text-gray-800 dark:text-white/90">
                        {p.member?.name}
                      </p>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        @{p.member?.username}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="py-3 text-center font-semibold text-gray-800 dark:text-white/90">
                    ${p.amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </TableCell>
                  <TableCell className="py-3 text-center text-sm text-gray-600 dark:text-gray-300">
                    {new Date(p.date).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="py-3">
                    <Badge variant="light" color={STATUS_COLOR[p.status] ?? "info"} size="sm">
                      {p.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

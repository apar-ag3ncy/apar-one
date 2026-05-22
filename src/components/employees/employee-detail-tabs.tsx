'use client';

import {
  AwardIcon,
  CalendarDaysIcon,
  ClipboardCheckIcon,
  LaptopIcon,
  UsersRoundIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DetailItem } from '@/components/shared/detail-item';
import { EmptyState } from '@/components/shared/empty-state';
import { formatDateIST } from '@/components/shared/format-date';
import { StatusBadge } from '@/components/shared/status-badge';
import {
  ActivityTabPlaceholder,
  DocumentsTabPlaceholder,
} from '@/components/shared/tab-placeholders';
import { UrlTabs, type UrlTab } from '@/components/shared/url-tabs';
import { DEPARTMENT_LABELS, EMPLOYMENT_TYPE_LABELS, type Employee } from './types';

export function EmployeeDetailTabs({ employee }: { employee: Employee }) {
  const tabs: UrlTab[] = [
    { value: 'profile', label: 'Profile' },
    { value: 'documents', label: 'Documents', count: employee.documentsCount },
    { value: 'reporting', label: 'Reporting' },
    { value: 'leaves', label: 'Leaves' },
    { value: 'attendance', label: 'Attendance' },
    { value: 'assets', label: 'Assets' },
    { value: 'performance', label: 'Performance' },
    { value: 'activity', label: 'Activity' },
  ];
  return (
    <UrlTabs tabs={tabs} defaultTab="profile">
      {{
        profile: <ProfileTab employee={employee} />,
        documents: (
          <DocumentsTabPlaceholder
            count={employee.documentsCount}
            description="KYC docs live in the restricted-kyc bucket; every access is logged. Available once Backend ships P1.11."
          />
        ),
        reporting: <ReportingTab employee={employee} />,
        leaves: <LeavesTab />,
        attendance: <AttendanceTab />,
        assets: <AssetsTab />,
        performance: <PerformanceTab />,
        activity: <ActivityTabPlaceholder subject={employee.fullName} />,
      }}
    </UrlTabs>
  );
}

function ProfileTab({ employee }: { employee: Employee }) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-base">Identity & employment</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
            <DetailItem label="Designation" value={employee.designation} />
            <DetailItem label="Department" value={DEPARTMENT_LABELS[employee.department]} />
            <DetailItem label="Type" value={EMPLOYMENT_TYPE_LABELS[employee.employmentType]} />
            <DetailItem
              label="Reports to"
              value={employee.reportsTo}
              emptyFallback={<span className="text-muted-foreground">No manager</span>}
            />
            <DetailItem label="Joined" value={formatDateIST(employee.joinedAt)} />
            <DetailItem label="Exit" value={formatDateIST(employee.exitedAt)} />
            <DetailItem label="Work email" value={employee.workEmail} />
            <DetailItem
              label="Phone"
              value={<span className="tabular-nums">{employee.phone}</span>}
            />
            <DetailItem label="City" value={employee.city} />
          </dl>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">KYC (masked)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <DetailItem
            label="PAN"
            value={
              employee.panMasked ? <span className="font-mono">{employee.panMasked}</span> : null
            }
            emptyFallback={<span className="text-muted-foreground">Not on file</span>}
          />
          <DetailItem
            label="Aadhaar"
            value={
              employee.aadhaarMasked ? (
                <span className="font-mono">{employee.aadhaarMasked}</span>
              ) : null
            }
            emptyFallback={<span className="text-muted-foreground">Not on file</span>}
          />
          <StatusBadge
            tone="warning"
            label="Full KYC requires HR + signed URL"
            dot={false}
            className="mt-2"
          />
          {employee.notes ? (
            <p className="text-muted-foreground mt-3 text-sm whitespace-pre-wrap">
              {employee.notes}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

function ReportingTab({ employee }: { employee: Employee }) {
  return (
    <EmptyState
      icon={UsersRoundIcon}
      title="Reporting tree not wired yet"
      description={
        employee.reportsTo
          ? `${employee.fullName} reports to ${employee.reportsTo}. Reports/direct-reports tree renders once Backend ships the recursive query.`
          : `${employee.fullName} has no manager set. Reports tree renders once Backend ships the recursive query.`
      }
    />
  );
}

function LeavesTab() {
  return (
    <EmptyState
      icon={CalendarDaysIcon}
      title="Leaves not wired yet"
      description="Leave balances and applications render once Backend ships P2.05."
    />
  );
}

function AttendanceTab() {
  return (
    <EmptyState
      icon={ClipboardCheckIcon}
      title="Attendance not wired yet"
      description="Monthly attendance grid + CSV import land in Phase 2 (P2.06)."
    />
  );
}

function AssetsTab() {
  return (
    <EmptyState
      icon={LaptopIcon}
      title="Assets not wired yet"
      description="Assigned laptops, phones, SIMs render here once Backend ships P2.07."
    />
  );
}

function PerformanceTab() {
  return (
    <EmptyState
      icon={AwardIcon}
      title="Performance not wired yet"
      description="KPI scores and quarterly reviews land in Phase 2 (P2.08). Warnings + testimonials follow in P2.09."
    />
  );
}

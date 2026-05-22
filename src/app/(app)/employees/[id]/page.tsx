import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EmployeeDetailTabs } from '@/components/employees/employee-detail-tabs';
import { findSampleEmployee } from '@/components/employees/sample-data';
import { EMPLOYEE_STATUS_LABELS, EMPLOYEE_STATUS_TONES } from '@/components/employees/types';
import { DetailHeader } from '@/components/shared/detail-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { StubAction } from '@/components/shared/stub-action';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const employee = findSampleEmployee(id);
  return {
    title: employee ? `${employee.fullName} · Apār Dashboard` : 'Employee · Apār Dashboard',
  };
}

export default async function EmployeeDetailPage({ params }: Props) {
  const { id } = await params;
  // TODO(backend): swap for getEmployee(id) once Backend ships the query helper, with
  // role-aware KYC masking enforced server-side.
  const employee = findSampleEmployee(id);
  if (!employee) notFound();

  return (
    <>
      <DetailHeader
        backHref="/employees"
        backLabel="All employees"
        title={employee.fullName}
        status={
          <StatusBadge
            tone={EMPLOYEE_STATUS_TONES[employee.status]}
            label={EMPLOYEE_STATUS_LABELS[employee.status]}
          />
        }
        subtitle={`${employee.designation} · ${employee.city}`}
        actions={
          <>
            <StubAction variant="outline">Edit</StubAction>
            <StubAction>Log activity</StubAction>
          </>
        }
      />
      <EmployeeDetailTabs employee={employee} />
    </>
  );
}

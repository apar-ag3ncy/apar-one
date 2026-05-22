import type { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import { EmployeesList } from '@/components/employees/employees-list';
import { SAMPLE_EMPLOYEES } from '@/components/employees/sample-data';
import { PageHeader } from '@/components/shared/page-header';

export const metadata: Metadata = {
  title: 'Employees · Apār Dashboard',
};

export default function EmployeesPage() {
  // TODO(backend): replace with a query helper from src/lib/db/queries/employees.ts.
  const data = SAMPLE_EMPLOYEES;
  const active = data.filter((e) => e.status === 'active').length;
  return (
    <>
      <PageHeader
        title="Employees"
        description={`${data.length} total · ${active} active. KYC remains masked on this list — restricted-bucket docs require role + signed URL.`}
        actions={
          <Button size="sm" disabled title="Server action pending (Backend agent).">
            New employee
          </Button>
        }
      />
      <EmployeesList data={data} />
    </>
  );
}

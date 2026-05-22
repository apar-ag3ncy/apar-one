import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { VendorDetailTabs } from '@/components/vendors/vendor-detail-tabs';
import { findSampleVendor } from '@/components/vendors/sample-data';
import {
  VENDOR_CATEGORY_LABELS,
  VENDOR_STATUS_LABELS,
  VENDOR_STATUS_TONES,
} from '@/components/vendors/types';
import { DetailHeader } from '@/components/shared/detail-header';
import { StatusBadge } from '@/components/shared/status-badge';
import { StubAction } from '@/components/shared/stub-action';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const vendor = findSampleVendor(id);
  return { title: vendor ? `${vendor.name} · Apār Dashboard` : 'Vendor · Apār Dashboard' };
}

export default async function VendorDetailPage({ params }: Props) {
  const { id } = await params;
  // TODO(backend): swap for getVendor(id) once Backend ships the query helper.
  const vendor = findSampleVendor(id);
  if (!vendor) notFound();

  return (
    <>
      <DetailHeader
        backHref="/vendors"
        backLabel="All vendors"
        title={vendor.name}
        status={
          <StatusBadge
            tone={VENDOR_STATUS_TONES[vendor.status]}
            label={VENDOR_STATUS_LABELS[vendor.status]}
          />
        }
        subtitle={`${VENDOR_CATEGORY_LABELS[vendor.category]} · ${vendor.city}`}
        actions={
          <>
            <StubAction variant="outline">Edit</StubAction>
            <StubAction>Record payment</StubAction>
          </>
        }
      />
      <VendorDetailTabs vendor={vendor} />
    </>
  );
}

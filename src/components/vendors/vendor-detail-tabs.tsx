'use client';

import { BookOpenIcon, FileSignatureIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DetailItem } from '@/components/shared/detail-item';
import { EmptyState } from '@/components/shared/empty-state';
import { formatINR } from '@/components/shared/format-inr';
import {
  ActivityTabPlaceholder,
  DocumentsTabPlaceholder,
} from '@/components/shared/tab-placeholders';
import { UrlTabs, type UrlTab } from '@/components/shared/url-tabs';
import { VENDOR_CATEGORY_LABELS, type Vendor } from './types';

export function VendorDetailTabs({ vendor }: { vendor: Vendor }) {
  const tabs: UrlTab[] = [
    { value: 'overview', label: 'Overview' },
    { value: 'ledger', label: 'Ledger' },
    { value: 'documents', label: 'Documents', count: vendor.documentsCount },
    { value: 'contracts', label: 'Contracts', count: vendor.contractsCount },
    { value: 'activity', label: 'Activity' },
  ];
  return (
    <UrlTabs tabs={tabs} defaultTab="overview">
      {{
        overview: <OverviewTab vendor={vendor} />,
        ledger: <LedgerTab vendor={vendor} />,
        documents: <DocumentsTabPlaceholder count={vendor.documentsCount} />,
        contracts: <ContractsTab vendor={vendor} />,
        activity: <ActivityTabPlaceholder subject={vendor.name} />,
      }}
    </UrlTabs>
  );
}

function OverviewTab({ vendor }: { vendor: Vendor }) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-base">Vendor details</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
            <DetailItem label="Category" value={VENDOR_CATEGORY_LABELS[vendor.category]} />
            <DetailItem label="City" value={vendor.city} />
            <DetailItem label="GSTIN" value={vendor.gstin} mono />
            <DetailItem label="PAN" value={vendor.pan} mono />
            <DetailItem
              label="TDS section"
              value={
                vendor.tdsSection === 'none' ? (
                  <span className="text-muted-foreground">Not applicable</span>
                ) : (
                  <span className="font-mono">{vendor.tdsSection}</span>
                )
              }
            />
            <DetailItem
              label="Contact"
              value={
                vendor.contactName ? (
                  <span>
                    {vendor.contactName}
                    {vendor.contactPhone ? (
                      <>
                        <br />
                        <span className="text-muted-foreground tabular-nums">
                          {vendor.contactPhone}
                        </span>
                      </>
                    ) : null}
                  </span>
                ) : null
              }
            />
          </dl>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Outstanding</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-semibold tabular-nums">
            {formatINR(vendor.outstandingPaise)}
          </div>
          <p className="text-muted-foreground mt-1 text-xs">
            Captured from invoices — not computed.
          </p>
          {vendor.notes ? (
            <p className="text-muted-foreground mt-4 text-sm whitespace-pre-wrap">{vendor.notes}</p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

function LedgerTab({ vendor }: { vendor: Vendor }) {
  return (
    <EmptyState
      icon={BookOpenIcon}
      title="Ledger not wired yet"
      description={`Transactions for ${vendor.name} land here once Backend ships the transactions schema and document extraction (Phase 3).`}
    />
  );
}

function ContractsTab({ vendor }: { vendor: Vendor }) {
  return (
    <EmptyState
      icon={FileSignatureIcon}
      title={
        vendor.contractsCount === 0
          ? 'No contracts yet'
          : `${vendor.contractsCount} contract${vendor.contractsCount === 1 ? '' : 's'}`
      }
      description="Contract tracking + renewal alerts land in Phase 2 (P2.11)."
    />
  );
}

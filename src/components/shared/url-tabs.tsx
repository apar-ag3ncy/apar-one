'use client';

import { parseAsString, useQueryState } from 'nuqs';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

export type UrlTab = {
  value: string;
  label: string;
  disabled?: boolean;
  /** Optional small badge (e.g. count) shown after the label. */
  count?: number | string;
};

type UrlTabsProps = {
  tabs: readonly UrlTab[];
  defaultTab: string;
  /** Query-param key used to track the active tab. Default `tab`. */
  paramKey?: string;
  /** Content keyed by tab value. Missing keys render `null`. */
  children: Record<string, React.ReactNode>;
  className?: string;
  listClassName?: string;
};

export function UrlTabs({
  tabs,
  defaultTab,
  paramKey = 'tab',
  children,
  className,
  listClassName,
}: UrlTabsProps) {
  const [raw, setRaw] = useQueryState(paramKey, parseAsString.withDefault(defaultTab));
  const valid = tabs.some((t) => t.value === raw);
  const value = valid ? raw : defaultTab;

  return (
    <Tabs
      value={value}
      onValueChange={(next) => {
        if (next === value) return;
        void setRaw(next === defaultTab ? null : next);
      }}
      className={cn('flex w-full flex-col gap-5', className)}
    >
      <div className="border-border/70 bg-secondary/40 -mx-1 overflow-x-auto rounded-t border-b px-3">
        <TabsList
          className={cn(
            'inline-flex h-auto gap-1 rounded-none border-0 bg-transparent p-0',
            listClassName,
          )}
        >
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              disabled={tab.disabled}
              className={cn(
                'group relative h-auto cursor-pointer gap-2 rounded-none border-0 bg-transparent px-3 py-2.5 text-[13px] font-medium shadow-none',
                'text-muted-foreground hover:text-foreground',
                // Active state: red text + red 2px underline (per .tab.active in Apār One styles).
                'data-[state=active]:text-primary data-[state=active]:bg-transparent data-[state=active]:font-semibold data-[state=active]:shadow-none',
                "after:bg-primary after:absolute after:right-0 after:bottom-[-1px] after:left-0 after:h-[2px] after:scale-x-0 after:content-['']",
                'after:transition-transform after:duration-200 data-[state=active]:after:scale-x-100',
              )}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined ? (
                <span className="bg-muted text-muted-foreground group-data-[state=active]:bg-primary/15 group-data-[state=active]:text-primary rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums">
                  {tab.count}
                </span>
              ) : null}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value} className="mt-0 outline-none">
          {children[tab.value] ?? null}
        </TabsContent>
      ))}
    </Tabs>
  );
}

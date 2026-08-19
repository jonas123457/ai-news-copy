import { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.04em] text-accent-foreground',
        className,
      )}
      {...props}
    />
  );
}

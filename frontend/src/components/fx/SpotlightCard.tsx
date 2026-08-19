import { HTMLAttributes, MouseEvent, useCallback } from 'react';
import { cn } from '@/lib/utils';

export function SpotlightCard({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  const onMove = useCallback((event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
    event.currentTarget.style.setProperty('--spot-o', '1');
  }, []);

  const onLeave = useCallback((event: MouseEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty('--spot-o', '0');
  }, []);

  return (
    <div
      className={cn(
        'spotlight rounded-[22px] border border-border bg-card text-card-foreground shadow-card transition-shadow duration-300 hover:shadow-lift',
        className,
      )}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      {...props}
    >
      {children}
    </div>
  );
}

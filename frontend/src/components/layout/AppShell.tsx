import { Moon, Sun } from 'lucide-react';
import { ReactNode, useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Aurora } from '@/components/fx/Aurora';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

function readTheme() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export function AppShell({
  userName,
  children,
}: {
  userName?: string;
  children: ReactNode;
}) {
  const [theme, setTheme] = useState<'light' | 'dark'>(readTheme);

  useEffect(() => {
    setTheme(readTheme());
  }, []);

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark', next === 'dark');
    window.localStorage.setItem('theme', next);
    setTheme(next);
  }

  const navClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors',
      isActive ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground',
    );

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <Aurora />
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-card focus:px-3 focus:py-2">
        Skip to content
      </a>
      <header className="glass hairline sticky top-0 z-20">
        <div className="mx-auto flex h-[52px] max-w-page items-center justify-between px-5 sm:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-foreground text-[11px] font-semibold text-background">
              AI
            </span>
            <span className="text-[15px] font-semibold tracking-tight">News Hub</span>
          </Link>
          <nav className="flex items-center gap-1">
            <NavLink to="/" end className={navClass}>Home</NavLink>
            <NavLink to="/briefings" className={navClass}>Archive</NavLink>
            <NavLink to="/profile" className={navClass}>Profile</NavLink>
            {userName ? (
              <span className="ml-2 hidden text-[13px] text-muted-foreground md:inline">{userName}</span>
            ) : null}
            <Button
              variant="ghost"
              size="sm"
              className="ml-1 h-8 w-8 rounded-full px-0"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </nav>
        </div>
      </header>
      <main id="main" className="relative mx-auto max-w-page px-5 pb-24 pt-10 sm:px-8 sm:pt-14">
        {children}
      </main>
    </div>
  );
}

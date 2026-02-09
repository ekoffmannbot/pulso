'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { LayoutList, MessageSquare, Settings, Bell, BarChart3 } from 'lucide-react';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: BarChart3 },
  { href: '/feed', label: 'Feed', icon: LayoutList },
  { href: '/ai', label: 'AI', icon: MessageSquare },
  { href: '/config', label: 'Config', icon: Settings },
];

export function Navbar() {
  const pathname = usePathname();
  const [alertCount, setAlertCount] = useState(0);

  useEffect(() => {
    fetch('/api/alertas')
      .then(r => r.json())
      .then(data => {
        const noLeidas = (data.data || []).filter((a: { leida: number }) => !a.leida).length;
        setAlertCount(noLeidas);
      })
      .catch(() => {});
  }, [pathname]);

  return (
    <nav className="sticky top-0 z-50 bg-pulso-bg border-b border-pulso-border/50">
      <div className="max-w-[960px] mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
        <Link href="/feed" className="text-xl font-bold text-pulso-accent tracking-tight">
          PULSO
        </Link>

        <div className="flex items-center gap-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors
                  ${isActive
                    ? 'bg-pulso-accent/10 text-pulso-accent'
                    : 'text-pulso-muted hover:text-pulso-text hover:bg-pulso-elevated/50'
                  }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}

          <Link
            href="/alertas"
            className={`relative p-2 transition-colors rounded-lg
              ${pathname === '/alertas'
                ? 'text-pulso-accent bg-pulso-accent/10'
                : 'text-pulso-muted hover:text-pulso-text hover:bg-pulso-elevated/50'
              }`}
          >
            <Bell className="w-4 h-4" />
            {alertCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-pulso-accent text-white text-[10px] font-bold
                             min-w-[16px] h-4 flex items-center justify-center rounded-full px-1">
                {alertCount > 9 ? '9+' : alertCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
}

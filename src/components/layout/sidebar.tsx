'use client';

import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarContent,
} from '@/components/ui/sidebar';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Wallet,
  ArrowLeftRight,
  BarChart3,
  UserCircle,
  Target,
  PiggyBank,
} from 'lucide-react';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { useAuth } from '@/contexts/auth-context';

const Logo = () => (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" stroke="hsl(var(--sidebar-primary))" strokeWidth="2" strokeLinejoin="round"/>
        <path d="M2 7L12 12L22 7" stroke="hsl(var(--sidebar-primary))" strokeWidth="2" strokeLinejoin="round"/>
        <path d="M12 12V22" stroke="hsl(var(--sidebar-primary))" strokeWidth="2" strokeLinejoin="round"/>
    </svg>
);


export function AppSidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const getInitials = (name: string = '') => name.charAt(0).toUpperCase();

  const menuItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/accounts', label: 'Contas', icon: Wallet },
    { href: '/transactions', label: 'Transações', icon: ArrowLeftRight },
    { href: '/goals', label: 'Metas', icon: Target },
    { href: '/budgets', label: 'Orçamentos', icon: PiggyBank },
    { href: '/reports', label: 'Relatórios', icon: BarChart3 },
    { href: '/profile', label: 'Perfil', icon: UserCircle },
  ];

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <Logo />
          <div className="flex flex-col">
            <span className="text-lg font-semibold tracking-tight text-sidebar-primary-foreground">
              Controle Fácil
            </span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.label}>
              <Link href={item.href} passHref>
                <SidebarMenuButton
                  isActive={pathname === item.href}
                  tooltip={item.label}
                  className="justify-start"
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-4 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src="https://picsum.photos/100" alt={user?.name} data-ai-hint="person face" />
            <AvatarFallback>{getInitials(user?.name)}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-semibold text-sidebar-primary-foreground">{user?.name}</span>
            <span className="text-xs text-sidebar-foreground">{user?.email}</span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

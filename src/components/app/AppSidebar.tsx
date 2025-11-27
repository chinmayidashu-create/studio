'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarContent,
  useSidebar,
} from '@/components/ui/sidebar';
import { BotMessageSquare, History, PlusCircle } from 'lucide-react';
import { Logo } from './Logo';

export function AppSidebar() {
  const pathname = usePathname();
  const { state } = useSidebar();

  const menuItems = [
    { href: '/', label: 'New Interview', icon: PlusCircle },
    { href: '/history', label: 'Interview History', icon: History },
  ];

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2">
          <Logo className="w-8 h-8 text-sidebar-primary-foreground" />
          <h1
            className={`font-semibold text-lg text-sidebar-primary-foreground transition-opacity duration-200 ${
              state === 'collapsed' ? 'opacity-0' : 'opacity-100'
            }`}
          >
            Ace Interview
          </h1>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map(({ href, label, icon: Icon }) => (
            <SidebarMenuItem key={href}>
              <Link href={href} passHref legacyBehavior>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === href}
                  tooltip={label}
                  className="justify-start"
                >
                  <a>
                    <Icon className="h-5 w-5" />
                    <span>{label}</span>
                  </a>
                </SidebarMenuButton>
              </Link>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}

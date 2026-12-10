
import {  BookOpen, BriefcaseBusiness, CalendarDays, ClipboardCheck, DoorOpen, GraduationCap, LayoutDashboard, Settings, ShieldCheck, UserRound, Users, UsersRound, Wallet, type LucideIcon } from 'lucide-react'

import type { UserSession } from '@/shared/providers/AuthProvider'

export type AppRole = UserSession['role']

export interface NavigationItem {
  path: string
  name: string
  icon: LucideIcon
  roles: AppRole[]
  showInSidebar: boolean
  subItems: NavigationItem[]
}

export const navigationItems: NavigationItem[] = [
  // Dashboard
  {
    path: "/dashboard",
    name: "Dashboard",
    icon: LayoutDashboard,
    roles: ["ADMIN", "TEACHER"],
    showInSidebar: true,
    subItems: [],
  },

  // Students
  {
    path: "/users",
    name: "Users",
    icon: Users,
    roles: ["ADMIN", "TEACHER"],
    showInSidebar: true,
    subItems: [
      {
        path: "/users/admins",
        name: "Admins",
        icon: ShieldCheck,
        roles: ["ADMIN"],
        showInSidebar: true,
        subItems: [],
      },
      {
        path: "/users/teachers",
        name: "Teachers",
        icon: GraduationCap,
        roles: ["ADMIN"],
        showInSidebar: true,
        subItems: [],
      },
      {
        path: "/users/staff",
        name: "Staff",
        icon: BriefcaseBusiness,
        roles: ["ADMIN"],
        showInSidebar: true,
        subItems: [],
      },
    ],
  },

  // Teachers
  {
    path: "/students",
    name: "Students",
    icon: UserRound,
    roles: ["ADMIN"],
    showInSidebar: true,
    subItems: [],
  },

  // Groups
  {
    path: "/groups",
    name: "Groups",
    icon: UsersRound,
    roles: ["ADMIN", "TEACHER"],
    showInSidebar: true,
    subItems: [],
  },
  {
    path: "/subjects",
    name: "Subjects",
    icon: BookOpen,
    roles: ["ADMIN"],
    showInSidebar: true,
    subItems: [],
  },

  // Timetable
  {
    path: "/schedule",
    name: "Schedule",
    icon: CalendarDays,
    roles: ["ADMIN", "TEACHER"],
    showInSidebar: true,
    subItems: [],
  },

  {
    path: "/rooms",
    name: "Rooms",
    icon: DoorOpen,
    roles: ["ADMIN", "TEACHER"],
    showInSidebar: true,
    subItems: [],
  },

  // Attendance
  {
    path: "/attendance",
    name: "Attendance",
    icon: ClipboardCheck,
    roles: ["ADMIN", "TEACHER"],
    showInSidebar: true,
    subItems: [],
  },

  {
    path: "/payments",
    name: "Payments",
    icon: Wallet,
    roles: ["ADMIN", "TEACHER"],
    showInSidebar: true,
    subItems: [],
  },
  // Settings
  {
    path: "/settings",
    name: "Settings",
    icon: Settings,
    roles: ["ADMIN"],
    showInSidebar: true,
    subItems: [],
  },

  // Hidden pages: accessible, but not displayed in the sidebar
  {
    path: "/students/[id]",
    name: "Student Details",
    icon: UserRound,
    roles: ["ADMIN", "TEACHER"],
    showInSidebar: false,
    subItems: [],
  },
  {
    path: "/teachers/[id]",
    name: "Teacher Details",
    icon: UserRound,
    roles: ["ADMIN"],
    showInSidebar: false,
    subItems: [],
  },
  {
    path: "/groups/[id]",
    name: "Group Details",
    icon: UsersRound,
    roles: ["ADMIN", "TEACHER"],
    showInSidebar: false,
    subItems: [],
  },
];


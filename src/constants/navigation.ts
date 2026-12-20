import {
  BookOpenCheck,
  Building2,
  ClipboardList,
  FilePlus2,
  FileStack,
  FileText,
  GraduationCap,
  IdCard,
  LayoutDashboard,
  Layers,
  type LucideIcon,
  Receipt,
  Rows3,
  Settings2,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react'
import { PAGE_TITLES } from '@/constants/labels'
import { ROUTES } from '@/routes/paths'
import { ADMIN_ROLES, type Role, Roles } from './roles'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  /**
   * Who sees the link; everyone signed in when omitted.
   */
  roles?: readonly Role[]
}

export interface NavGroup {
  label?: string
  items: NavItem[]
}

/**
 * The sidebar, grouped as in the MVC app.
 */
export const navigation: NavGroup[] = [
  {
    items: [{ label: PAGE_TITLES.dashboard, to: ROUTES.home, icon: LayoutDashboard }],
  },
  {
    label: 'Academic',
    items: [
      { label: PAGE_TITLES.sections, to: ROUTES.sections, icon: Rows3 },
      { label: PAGE_TITLES.classes, to: ROUTES.classes, icon: Layers },
      { label: PAGE_TITLES.subjects, to: ROUTES.subjects, icon: BookOpenCheck },
      { label: PAGE_TITLES.subjectGroups, to: ROUTES.subjectGroups, icon: ClipboardList },
    ],
  },
  {
    label: PAGE_TITLES.students,
    items: [
      { label: 'All Students', to: ROUTES.students, icon: GraduationCap, roles: ADMIN_ROLES },
      { label: 'Register Student', to: ROUTES.registerStudent, icon: UserPlus, roles: ADMIN_ROLES },
      { label: PAGE_TITLES.attendance, to: ROUTES.attendance, icon: UserCheck },
    ],
  },
  {
    label: 'Finance',
    items: [
      { label: PAGE_TITLES.fees, to: ROUTES.fees, icon: Wallet, roles: ADMIN_ROLES },
      { label: PAGE_TITLES.expenses, to: ROUTES.expenses, icon: Receipt, roles: ADMIN_ROLES },
    ],
  },
  {
    label: 'Examination',
    items: [
      { label: PAGE_TITLES.examGroups, to: ROUTES.examGroups, icon: ClipboardList },
      { label: PAGE_TITLES.generatePaper, to: ROUTES.generatePaper, icon: FilePlus2 },
      { label: PAGE_TITLES.savedPapers, to: ROUTES.papers, icon: FileText },
      { label: PAGE_TITLES.pastPapers, to: ROUTES.pastPapers, icon: FileStack, roles: ADMIN_ROLES },
      { label: PAGE_TITLES.paperSettings, to: ROUTES.paperSettings, icon: Settings2, roles: ADMIN_ROLES },
    ],
  },
  {
    label: 'Tests',
    items: [{ label: PAGE_TITLES.testGroups, to: ROUTES.testGroups, icon: FileStack }],
  },
  {
    label: 'Reports',
    items: [{ label: PAGE_TITLES.idCards, to: ROUTES.idCards, icon: IdCard, roles: ADMIN_ROLES }],
  },
  {
    label: 'Administration',
    items: [
      { label: PAGE_TITLES.teachers, to: ROUTES.teachers, icon: Users, roles: ADMIN_ROLES },
      { label: PAGE_TITLES.institutes, to: ROUTES.institutes, icon: Building2, roles: [Roles.SuperAdmin] },
    ],
  },
]

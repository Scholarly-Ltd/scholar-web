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
    items: [{ label: 'Dashboard', to: ROUTES.home, icon: LayoutDashboard }],
  },
  {
    label: 'Academic',
    items: [
      { label: 'Sections', to: ROUTES.sections, icon: Rows3 },
      { label: 'Classes', to: ROUTES.classes, icon: Layers },
      { label: 'Subjects', to: ROUTES.subjects, icon: BookOpenCheck },
      { label: 'Subject Groups', to: ROUTES.subjectGroups, icon: ClipboardList },
    ],
  },
  {
    label: 'Students',
    items: [
      { label: 'All Students', to: ROUTES.students, icon: GraduationCap, roles: ADMIN_ROLES },
      { label: 'Register Student', to: ROUTES.registerStudent, icon: UserPlus, roles: ADMIN_ROLES },
      { label: 'Attendance', to: ROUTES.attendance, icon: UserCheck },
    ],
  },
  {
    label: 'Finance',
    items: [
      { label: 'Fees', to: ROUTES.fees, icon: Wallet, roles: ADMIN_ROLES },
      { label: 'Expenses', to: ROUTES.expenses, icon: Receipt, roles: ADMIN_ROLES },
    ],
  },
  {
    label: 'Examination',
    items: [
      { label: 'Exam Groups', to: ROUTES.examGroups, icon: ClipboardList },
      { label: 'Generate Paper', to: ROUTES.generatePaper, icon: FilePlus2 },
      { label: 'Saved Papers', to: ROUTES.papers, icon: FileText },
      { label: 'Past Papers', to: ROUTES.pastPapers, icon: FileStack },
      { label: 'Paper Settings', to: ROUTES.paperSettings, icon: Settings2, roles: ADMIN_ROLES },
    ],
  },
  {
    label: 'Tests',
    items: [{ label: 'Test Groups', to: ROUTES.testGroups, icon: FileStack }],
  },
  {
    label: 'Reports',
    items: [{ label: 'ID Cards', to: ROUTES.idCards, icon: IdCard, roles: ADMIN_ROLES }],
  },
  {
    label: 'Administration',
    items: [
      { label: 'Teachers', to: ROUTES.teachers, icon: Users, roles: ADMIN_ROLES },
      { label: 'Institutes', to: ROUTES.institutes, icon: Building2, roles: [Roles.SuperAdmin] },
    ],
  },
]

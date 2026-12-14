import { createBrowserRouter, Navigate } from 'react-router';
import { AdminDashboard } from '../features/admin/AdminDashboard';
import { AllTicketsPage } from '../features/admin/AllTicketsPage';
import { AnnouncementsPage } from '../features/admin/AnnouncementsPage';
import { DepartmentsPage } from '../features/admin/DepartmentsPage';
import { FaqsPage } from '../features/admin/FaqsPage';
import { ReportsPage } from '../features/admin/ReportsPage';
import { UsersPage } from '../features/admin/UsersPage';
import { AuthPage } from '../features/auth/AuthPage';
import { ChangePasswordPage } from '../features/auth/ChangePasswordPage';
import { ProfilePage } from '../features/auth/ProfilePage';
import { DeptReportsPage } from '../features/hod/DeptReportsPage';
import { EscalationsPage } from '../features/hod/EscalationsPage';
import { HodDashboard } from '../features/hod/HodDashboard';
import { TeamPage } from '../features/hod/TeamPage';
import { LandingPage } from '../features/landing/LandingPage';
import { AppointmentsPage } from '../features/staff/AppointmentsPage';
import { DepartmentTicketsPage } from '../features/staff/DepartmentTicketsPage';
import { KanbanPage } from '../features/staff/KanbanPage';
import { StaffDashboard } from '../features/staff/StaffDashboard';
import { StaffTicketPage } from '../features/staff/StaffTicketPage';
import { StudentDashboard } from '../features/student/StudentDashboard';
import { MyTicketsPage } from '../features/tickets/MyTicketsPage';
import { NewTicketPage } from '../features/tickets/NewTicketPage';
import { TicketDetailsPage } from '../features/tickets/TicketDetailsPage';
import { ProtectedRoute } from './ProtectedRoute';

const S = ({ children }) => <ProtectedRoute allowedRoles={['student']}>{children}</ProtectedRoute>;
const ST = ({ children }) => <ProtectedRoute allowedRoles={['staff', 'hod']}>{children}</ProtectedRoute>;
const HOD = ({ children }) => <ProtectedRoute allowedRoles={['hod']}>{children}</ProtectedRoute>;
const AD = ({ children }) => <ProtectedRoute allowedRoles={['admin']}>{children}</ProtectedRoute>;

export const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/auth', element: <AuthPage /> },
  { path: '/change-password', element: <ProtectedRoute><ChangePasswordPage /></ProtectedRoute> },
  { path: '/profile', element: <ProtectedRoute><ProfilePage /></ProtectedRoute> },
  { path: '/student', element: <Navigate to="/student/dashboard" replace /> },
  { path: '/student/dashboard', element: <S><StudentDashboard /></S> },
  { path: '/student/tickets', element: <S><MyTicketsPage /></S> },
  { path: '/student/tickets/new', element: <S><NewTicketPage /></S> },
  { path: '/student/tickets/:id', element: <S><TicketDetailsPage /></S> },
  { path: '/staff', element: <Navigate to="/staff/dashboard" replace /> },
  { path: '/hod', element: <Navigate to="/hod/dashboard" replace /> },
  { path: '/hod/dashboard', element: <HOD><HodDashboard /></HOD> },
  { path: '/hod/team', element: <HOD><TeamPage /></HOD> },
  { path: '/hod/escalations', element: <HOD><EscalationsPage /></HOD> },
  { path: '/hod/reports', element: <HOD><DeptReportsPage /></HOD> },
  { path: '/staff/dashboard', element: <ST><StaffDashboard /></ST> },
  { path: '/staff/tickets', element: <ST><DepartmentTicketsPage /></ST> },
  { path: '/staff/kanban', element: <ST><KanbanPage /></ST> },
  { path: '/staff/tickets/:id', element: <ST><StaffTicketPage /></ST> },
  { path: '/staff/appointments', element: <ST><AppointmentsPage /></ST> },
  { path: '/admin', element: <Navigate to="/admin/dashboard" replace /> },
  { path: '/admin/dashboard', element: <AD><AdminDashboard /></AD> },
  { path: '/admin/departments', element: <AD><DepartmentsPage /></AD> },
  { path: '/admin/users', element: <AD><UsersPage /></AD> },
  { path: '/admin/tickets', element: <AD><AllTicketsPage /></AD> },
  { path: '/admin/tickets/:id', element: <AD><TicketDetailsPage readOnly /></AD> },
  { path: '/admin/faqs', element: <AD><FaqsPage /></AD> },
  { path: '/admin/announcements', element: <AD><AnnouncementsPage /></AD> },
  { path: '/admin/reports', element: <AD><ReportsPage /></AD> },
]);

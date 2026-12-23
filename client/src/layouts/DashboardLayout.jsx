import {
  Award, BriefcaseBusiness, Building2, ChartColumn, ClipboardList, Globe, LayoutDashboard,
  LogOut, Megaphone, Menu, UserCog, UserRound, Users, X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';

const menus = {
  admin: [
    ['', 'Overview', LayoutDashboard],
    ['students', 'Students', Users],
    ['tpos', 'TPO accounts', UserCog],
    ['companies', 'Companies', Building2],
    ['drives', 'Placement drives', BriefcaseBusiness],
    ['announcements', 'Announcements', Megaphone],
    ['reports', 'Placement reports', ChartColumn],
  ],
  tpo: [
    ['', 'Overview', LayoutDashboard],
    ['students', 'Students', Users],
    ['companies', 'Companies', Building2],
    ['drives', 'Placement drives', BriefcaseBusiness],
    ['applications', 'Applications', ClipboardList],
    ['announcements', 'Announcements', Megaphone],
    ['statistics', 'Placement statistics', ChartColumn],
  ],
  student: [
    ['', 'Overview', LayoutDashboard],
    ['profile', 'My profile', UserRound],
    ['drives', 'Available drives', BriefcaseBusiness],
    ['applications', 'My applications', ClipboardList],
    ['announcements', 'Announcements', Megaphone],
    ['status', 'Placement status', Award],
  ],
};

const roleNames = { admin: 'Administrator', tpo: 'Training & Placement Officer', student: 'Student' };

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  const itemClass = 'flex w-full items-center gap-3 border-l-4 px-4 py-2.5 text-left font-semibold';

  return (
    <div className="min-h-dvh bg-navy-50 lg:pl-64">
      <a href="#main" className="sr-only focus:not-sr-only focus:p-3">Skip to content</a>
      <header className="sticky top-0 z-30 flex items-center justify-between bg-navy-900 px-4 py-2 lg:hidden">
        <Logo onDark compact />
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="rounded p-2 text-white">
          <Menu />
        </button>
      </header>

      {open && <div className="fixed inset-0 z-30 bg-navy-900/60 lg:hidden" onClick={() => setOpen(false)} aria-hidden="true" />}

      <aside className={`fixed inset-y-0 left-0 z-40 w-64 flex-col bg-navy-900 text-navy-100 lg:flex ${open ? 'flex' : 'hidden'}`}>
        <div className="flex items-center justify-between px-4 py-4">
          <Link to={`/${user.role}`}><Logo onDark compact /></Link>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="rounded p-1 lg:hidden"><X /></button>
        </div>
        <nav aria-label="Dashboard" className="grow overflow-y-auto py-2">
          {menus[user.role].map(([path, label, Icon]) => (
            <NavLink
              key={path}
              to={path ? `/${user.role}/${path}` : `/${user.role}`}
              end={!path}
              className={({ isActive }) =>
                `${itemClass} ${isActive ? 'border-brand-600 bg-navy-700 text-white' : 'border-transparent hover:bg-navy-800 hover:text-white'}`
              }
            >
              <Icon className="size-5 shrink-0" aria-hidden="true" />{label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-navy-700 py-3">
          <p className="px-5 pb-2 leading-snug">
            <span className="block truncate font-semibold text-white">{user.name}</span>
            <span className="block text-sm text-navy-200">{roleNames[user.role]}</span>
          </p>
          <Link to="/" className={`${itemClass} border-transparent py-2 hover:bg-navy-800`}>
            <Globe className="size-5" aria-hidden="true" />View website
          </Link>
          <button
            type="button"
            className={`${itemClass} border-transparent py-2 hover:bg-navy-800`}
            onClick={logout} // ProtectedRoute then shows the login page
          >
            <LogOut className="size-5" aria-hidden="true" />Log out
          </button>
        </div>
      </aside>

      <main id="main" className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
        <Outlet />
      </main>
    </div>
  );
}

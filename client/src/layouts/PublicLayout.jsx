import { Globe, MapPin, Menu, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import Button from '../components/Button';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import useFetch from '../hooks/useFetch';
import { publicApi } from '../services/api';
import { COLLEGE } from '../utils/constants';

const links = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About the cell' },
  { to: '/statistics', label: 'Placement statistics' },
  { to: '/recruiters', label: 'Recruiters' },
];

export default function PublicLayout() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const home = useFetch(() => publicApi.home(), []);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  const account = user ? (
    <Button to={`/${user.role}`}>My dashboard</Button>
  ) : (
    <>
      <Button to="/login" variant="secondary">Log in</Button>
      <Button to="/register" variant="accent">Register</Button>
    </>
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:p-3">Skip to content</a>
      {home.data?.hasSampleData && (
        <p className="bg-amber-100 px-4 py-2 text-center text-sm font-semibold text-amber-950">
          Sample data: the students, companies, drives and figures here are invented. They are not official placement results.
        </p>
      )}

      <header className="sticky top-0 z-30 border-b border-navy-100 bg-white">
        <div className="container-page flex items-center justify-between gap-4 py-3">
          <Link to="/" aria-label="AISSMS College of Engineering placement portal, home"><Logo /></Link>
          <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
            {links.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end
                className={({ isActive }) =>
                  `border-b-2 py-1 font-semibold whitespace-nowrap ${isActive ? 'border-brand-600 text-navy-900' : 'border-transparent text-slate-600 hover:text-navy-900'}`
                }
              >
                {label}
              </NavLink>
            ))}
            <span className="flex gap-2">{account}</span>
          </nav>
          <button
            type="button"
            className="rounded p-2 text-navy-900 lg:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
        {menuOpen && (
          <nav aria-label="Main" className="container-page space-y-1 border-t border-navy-100 py-3 lg:hidden">
            {links.map(({ to, label }) => (
              <NavLink key={to} to={to} end className={({ isActive }) => `block rounded px-3 py-2 font-semibold ${isActive ? 'bg-navy-50 text-navy-900' : 'text-slate-700'}`}>
                {label}
              </NavLink>
            ))}
            <span className="flex gap-2 px-3 pt-2">{account}</span>
          </nav>
        )}
      </header>

      <main id="main" className="grow">
        <Outlet context={home} />
      </main>

      <footer className="border-t-4 border-brand-600 bg-navy-900 text-navy-100">
        <div className="container-page grid gap-8 py-10 md:grid-cols-[1.4fr_1fr_1.2fr]">
          <div>
            <Logo onDark />
            <p className="mt-4 max-w-sm">
              The portal for campus drives, applications and selection results at {COLLEGE.name}.
            </p>
          </div>
          <nav aria-label="Footer">
            <ul className="space-y-2">
              {[...links, { to: '/register', label: 'Student registration' }].map(({ to, label }) => (
                <li key={to}><Link to={to} className="hover:text-white hover:underline">{label}</Link></li>
              ))}
            </ul>
          </nav>
          <address className="space-y-3 not-italic">
            <p className="flex gap-3"><MapPin className="mt-1 size-4 shrink-0" aria-hidden="true" />{COLLEGE.address}</p>
            <p className="flex gap-3">
              <Phone className="mt-1 size-4 shrink-0" aria-hidden="true" />
              <a href={COLLEGE.phoneLink} className="hover:underline">{COLLEGE.phone}</a>
            </p>
            <p className="flex gap-3">
              <Globe className="mt-1 size-4 shrink-0" aria-hidden="true" />
              <a href={COLLEGE.website} className="hover:underline">aissmscoe.com</a>
            </p>
          </address>
        </div>
      </footer>
    </div>
  );
}

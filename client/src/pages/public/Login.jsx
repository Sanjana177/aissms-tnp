import { Link, Navigate, useLocation, useOutletContext } from 'react-router-dom';
import Button from '../../components/Button';
import { Loader } from '../../components/Feedback';
import Field, { FormMessage } from '../../components/Field';
import { useAuth } from '../../context/AuthContext';
import useForm from '../../hooks/useForm';

const demoAccounts = [
  ['Admin', 'admin@aissms.demo'],
  ['TPO', 'tpo@aissms.demo'],
  ['Student', 'student@aissms.demo'],
];

export default function Login() {
  const { user, loading, login } = useAuth();
  const home = useOutletContext();
  const from = useLocation().state?.from;
  const form = useForm({ email: '', password: '' }, login);

  if (loading) return <Loader />;
  if (user) {
    // Return to the page that asked for a login, if this role may open it
    const allowed = from === `/${user.role}` || from?.startsWith(`/${user.role}/`);
    return <Navigate to={allowed ? from : `/${user.role}`} replace />;
  }

  return (
    <div className="container-page max-w-md py-14">
      <title>Log in | AISSMS COE Placement Portal</title>
      <h1 className="text-3xl">Log in</h1>
      <p className="mt-1">Students, TPOs and administrators use the same form.</p>
      <form onSubmit={form.submit} className="mt-6 space-y-5">
        <FormMessage>{form.message}</FormMessage>
        <Field label="Email" type="email" autoComplete="email" required {...form.field('email')} />
        <Field label="Password" type="password" autoComplete="current-password" required {...form.field('password')} />
        <Button type="submit" loading={form.saving} className="w-full">Log in</Button>
      </form>
      <p className="mt-5">New student? <Link to="/register" className="link">Create an account</Link></p>
      <p className="mt-1 text-slate-600">Forgot your password? Ask the TnP cell to reset it.</p>

      {/* Only shown while the seed script's demo accounts are in the database */}
      {home.data?.hasDemoData && (
        <section className="mt-8 rounded-lg border border-dashed border-navy-300 p-4">
          <h2 className="text-lg">Demo accounts</h2>
          <p className="mt-1 text-sm">Choose one to fill in the form. The password is Demo@123.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {demoAccounts.map(([role, email]) => (
              <Button key={role} size="sm" variant="secondary" onClick={() => form.setValues({ email, password: 'Demo@123' })}>{role}</Button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

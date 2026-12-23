import { Link, Navigate } from 'react-router-dom';
import Button from '../../components/Button';
import { Loader } from '../../components/Feedback';
import Field, { FormMessage } from '../../components/Field';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import useForm from '../../hooks/useForm';
import { DEPARTMENTS } from '../../utils/constants';

export default function Register() {
  const { user, loading, register } = useAuth();
  const toast = useToast();
  const form = useForm(
    { name: '', email: '', prn: '', phone: '', department: '', graduationYear: '', password: '', confirmPassword: '' },
    async ({ confirmPassword, ...values }) => {
      if (values.password !== confirmPassword) {
        throw { message: 'Please correct the highlighted fields.', errors: { confirmPassword: 'The passwords do not match.' } };
      }
      await register(values);
      toast('Account created. Add your CGPA next so your eligibility can be checked.');
    }
  );

  if (loading) return <Loader />;
  if (user) return <Navigate to={user.role === 'student' ? '/student/profile' : `/${user.role}`} replace />;

  return (
    <div className="container-page max-w-3xl py-12">
      <title>Student registration | AISSMS COE Placement Portal</title>
      <h1 className="text-3xl">Student registration</h1>
      <p className="mt-1">For students of AISSMS College of Engineering. You add your marks after this step.</p>
      <form onSubmit={form.submit} className="mt-6 space-y-6">
        <FormMessage>{form.message}</FormMessage>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" autoComplete="name" required maxLength="100" {...form.field('name')} />
          <Field label="PRN" required pattern="[A-Za-z0-9]{6,15}" title="6 to 15 letters and numbers" hint="As printed on your college ID" {...form.field('prn')} />
          <Field label="Email" type="email" autoComplete="email" required {...form.field('email')} />
          <Field label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" required pattern="[6-9][0-9]{9}" title="10-digit mobile number" {...form.field('phone')} />
          <Field label="Department" as="select" required placeholder="Choose a department" options={DEPARTMENTS} {...form.field('department')} />
          <Field label="Graduation year" type="number" required min="2000" max="2100" {...form.field('graduationYear')} />
          <Field label="Password" type="password" autoComplete="new-password" required minLength="8" hint="At least 8 characters with a letter and a number" {...form.field('password')} />
          <Field label="Confirm password" type="password" autoComplete="new-password" required {...form.field('confirmPassword')} />
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <Button type="submit" loading={form.saving}>Create account</Button>
          <p>Already registered? <Link to="/login" className="link">Log in</Link></p>
        </div>
      </form>
    </div>
  );
}

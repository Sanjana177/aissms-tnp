import AcademicFields, { formToProfile, profileToForm } from '../../components/AcademicFields';
import Button from '../../components/Button';
import Field, { FormMessage } from '../../components/Field';
import PageHeader from '../../components/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import useForm from '../../hooks/useForm';
import { studentApi } from '../../services/api';

export default function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const form = useForm({ name: user.name, ...profileToForm(user.profile) }, async (values) => {
    const { user: updated } = await studentApi.updateMe(formToProfile(values));
    setUser(updated);
    toast('Profile saved.');
  });

  return (
    <>
      <PageHeader title="My profile" description="Drives check your CGPA, backlogs, department and graduation year. Keep them accurate." />
      <form onSubmit={form.submit} className="panel space-y-6 p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" autoComplete="name" required maxLength="100" {...form.field('name')} />
          <Field label="PRN" required disabled value={user.profile.prn} />
          <Field label="Email" required disabled value={user.email} hint="Ask the TnP cell to change your email or PRN" />
        </div>
        <h2 className="border-t border-navy-100 pt-5 text-xl">Academic and contact details</h2>
        <AcademicFields form={form} cgpaRequired />
        <FormMessage>{form.message}</FormMessage>
        <Button type="submit" loading={form.saving}>Save profile</Button>
      </form>
    </>
  );
}

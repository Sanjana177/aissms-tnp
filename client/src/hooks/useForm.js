import { useState } from 'react';

// Keeps form values, sends them, and collects the error for each field.
//   const form = useForm({ name: '' }, async (values) => { ... });
//   <form onSubmit={form.submit}> <Field label="Name" {...form.field('name')} />
export default function useForm(initialValues, onSubmit) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const setValue = (name, value) => {
    setValues((old) => ({ ...old, [name]: value }));
    setErrors((old) => ({ ...old, [name]: undefined }));
  };

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => setValue(name, event.target.value),
  });

  const submit = async (event) => {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setErrors({});
    setMessage('');
    try {
      await onSubmit(values);
    } catch (error) {
      setErrors(error.errors || {});
      setMessage(error.message || 'Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return { values, errors, message, saving, setValue, setValues, field, submit };
}

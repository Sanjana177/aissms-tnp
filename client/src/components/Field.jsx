import { useId } from 'react';

// One labelled form control with its hint and error message.
//   <Field label="Department" as="select" options={DEPARTMENTS} {...form.field('department')} />
export default function Field({ label, error, hint, as = 'input', options, placeholder, className = '', ...props }) {
  const id = useId();
  const control = {
    id,
    className: 'input',
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error || hint ? `${id}-note` : undefined,
    ...props,
  };

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block font-semibold text-slate-800">
        {label}
        {props.required ? null : <span className="font-normal text-slate-500"> (optional)</span>}
      </label>
      {as === 'select' && (
        <select {...control}>
          {placeholder && <option value="" disabled={props.required}>{placeholder}</option>}
          {options.map((option) => {
            const { value, label: text } = typeof option === 'object' ? option : { value: option, label: option };
            return <option key={value} value={value}>{text}</option>;
          })}
        </select>
      )}
      {as === 'textarea' && <textarea rows={5} placeholder={placeholder} {...control} />}
      {as === 'input' && <input placeholder={placeholder} {...control} />}
      {(error || hint) && (
        <p id={`${id}-note`} className={`mt-1 text-sm ${error ? 'font-semibold text-brand-700' : 'text-slate-600'}`}>
          {error || hint}
        </p>
      )}
    </div>
  );
}

// The general error at the top of a form
export function FormMessage({ children }) {
  if (!children) return null;
  return (
    <p role="alert" className="rounded-md border border-brand-300 bg-brand-50 px-4 py-3 font-semibold text-brand-700">
      {children}
    </p>
  );
}

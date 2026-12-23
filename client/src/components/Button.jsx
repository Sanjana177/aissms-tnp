import { LoaderCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const styles = {
  primary: 'bg-navy-800 text-white hover:bg-navy-700',
  accent: 'bg-brand-600 text-white hover:bg-brand-700',
  secondary: 'border border-navy-300 bg-white text-navy-800 hover:bg-navy-50',
  danger: 'border border-brand-300 bg-white text-brand-700 hover:bg-brand-50',
  ghost: 'text-navy-700 hover:bg-navy-50',
};

const sizes = { md: 'px-4 py-2', sm: 'px-3 py-1.5 text-sm' };

// A button, or a link that looks like one when "to" is given
export default function Button({ variant = 'primary', size = 'md', icon: Icon, loading, to, className = '', children, ...props }) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${sizes[size]} ${className}`;
  const content = (
    <>
      {loading ? (
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        Icon && <Icon className="size-4 shrink-0" aria-hidden="true" />
      )}
      {children}
    </>
  );

  if (to) {
    return <Link to={to} className={classes} {...props}>{content}</Link>;
  }
  return (
    <button type="button" className={classes} {...props} disabled={loading || props.disabled}>
      {content}
    </button>
  );
}

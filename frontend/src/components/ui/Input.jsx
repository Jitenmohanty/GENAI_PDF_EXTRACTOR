import { clsx } from 'clsx';
import { forwardRef } from 'react';

const Input = forwardRef(({ 
  label, 
  error, 
  className = '', 
  containerClassName = '',
  ...props 
}, ref) => {
  return (
    <div className={clsx('w-full group/field', containerClassName)}>
      {label && (
        <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2 group-focus-within/field:text-brand-400 transition-colors">
          {label}
        </label>
      )}
      <div className="relative">
        <div className="absolute -inset-1 bg-gradient-to-r from-brand-600/10 to-indigo-600/10 rounded-xl blur opacity-0 group-focus-within/field:opacity-100 transition duration-500"></div>
        <input
          ref={ref}
          className={clsx(
            'relative w-full px-5 py-3.5 bg-slate-900 border border-white/5 rounded-xl transition-all duration-300',
            'text-white placeholder-slate-700 outline-none',
            'focus:border-brand-500/50 shadow-inner',
            error && 'border-red-500 focus:border-red-500',
            className
          )}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-2 text-[10px] font-bold uppercase tracking-widest text-red-500 animate-pulse">{error}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;

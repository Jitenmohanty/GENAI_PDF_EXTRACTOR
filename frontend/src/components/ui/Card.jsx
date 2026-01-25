import { clsx } from 'clsx';

const Card = ({ children, className = '', hover = false, ...props }) => {
  return (
    <div
      className={clsx(
        'bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 rounded-xl shadow-xl',
        hover && 'hover:border-purple-500/50 transition-all duration-300 hover:shadow-purple-500/20',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

const CardHeader = ({ children, className = '' }) => {
  return (
    <div className={clsx('p-6 border-b border-slate-700/50', className)}>
      {children}
    </div>
  );
};

const CardBody = ({ children, className = '' }) => {
  return (
    <div className={clsx('p-6', className)}>
      {children}
    </div>
  );
};

const CardFooter = ({ children, className = '' }) => {
  return (
    <div className={clsx('p-6 border-t border-slate-700/50', className)}>
      {children}
    </div>
  );
};

Card.Header = CardHeader;
Card.Body = CardBody;
Card.Footer = CardFooter;

export default Card;

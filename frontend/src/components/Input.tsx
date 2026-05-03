import React from 'react';

/**
 * Input component variants
 */
export type InputVariant = 'text' | 'email' | 'password' | 'number' | 'search';

/**
 * Input component props
 */
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  variant?: InputVariant;
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
}

/**
 * Input component
 * Reusable input field with label, error handling, and icon support
 */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      variant = 'text',
      label,
      error,
      helperText,
      icon,
      className = '',
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'w-full px-4 py-2 border rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2';

    const variantStyles: Record<InputVariant, string> = {
      text: 'border-gray-300 focus:border-blue-500 focus:ring-blue-500',
      email: 'border-gray-300 focus:border-blue-500 focus:ring-blue-500',
      password: 'border-gray-300 focus:border-blue-500 focus:ring-blue-500',
      number: 'border-gray-300 focus:border-blue-500 focus:ring-blue-500',
      search: 'border-gray-300 focus:border-blue-500 focus:ring-blue-500',
    };

    const errorStyles = error ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : '';

    const combinedClassName = `${baseStyles} ${variantStyles[variant]} ${errorStyles} ${className}`;

    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
        )}

        <div className="relative">
          {icon && <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">{icon}</div>}

          <input
            ref={ref}
            type={variant}
            className={`${combinedClassName} ${icon ? 'pl-10' : ''}`}
            {...props}
          />
        </div>

        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        {helperText && !error && <p className="mt-1 text-sm text-gray-500">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

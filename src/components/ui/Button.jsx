import React from 'react';

/**
 * Reusable Button Component
 * @param {Object} props
 * @param {'primary' | 'ghost' | 'neon'} props.variant
 * @param {'sm' | 'md' | 'lg'} props.size
 */
export function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  ...props 
}) {
  const baseClass = 'btn';
  const variantClass = `btn--${variant}`;
  const sizeClass = size !== 'md' ? `btn--${size}` : '';
  
  return (
    <button 
      className={`${baseClass} ${variantClass} ${sizeClass} ${className}`} 
      {...props}
    >
      {children}
    </button>
  );
}

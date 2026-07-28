import React from 'react';

/**
 * Reusable Section Wrapper Component
 * @param {Object} props
 * @param {boolean} props.muted - Whether the section should have a muted background
 * @param {boolean} props.padding - Whether to apply standard section padding
 */
export function Section({ 
  children, 
  muted = false, 
  padding = true, 
  className = '', 
  ...props 
}) {
  const baseClass = 'home-section';
  const mutedClass = muted ? 'home-section--muted' : '';
  const paddingClass = padding ? 'section-padding' : '';
  
  return (
    <section 
      className={`${baseClass} ${mutedClass} ${paddingClass} ${className}`} 
      {...props}
    >
      {children}
    </section>
  );
}

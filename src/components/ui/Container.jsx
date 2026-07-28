import React from 'react';

/**
 * Reusable Container Component
 * @param {Object} props
 * @param {boolean} props.fluid - Whether the container should be full-width
 */
export function Container({ 
  children, 
  fluid = false, 
  className = '', 
  ...props 
}) {
  const containerClass = fluid ? 'container-fluid' : 'container';
  
  return (
    <div 
      className={`${containerClass} ${className}`} 
      {...props}
    >
      {children}
    </div>
  );
}

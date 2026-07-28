import React from 'react';

/**
 * Reusable Card Component with Glassmorphism
 * @param {Object} props
 * @param {boolean} props.glass - Whether to use glassmorphism effect
 */
export function Card({ 
  children, 
  glass = true, 
  className = '', 
  ...props 
}) {
  const baseClass = glass ? 'glass-card' : 'card';
  
  return (
    <div 
      className={`${baseClass} ${className}`} 
      {...props}
    >
      {children}
    </div>
  );
}

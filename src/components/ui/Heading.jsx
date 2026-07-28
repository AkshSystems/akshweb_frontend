import React from 'react';

/**
 * Reusable Heading Component
 * @param {Object} props
 * @param {1 | 2 | 3 | 4} props.level - Heading level (h1-h4)
 * @param {'hero' | 'section' | 'card' | 'default'} props.variant
 */
export function Heading({ 
  children, 
  level = 2, 
  variant = 'default', 
  className = '', 
  ...props 
}) {
  const Tag = `h${level}`;
  
  const variantClass = variant === 'hero' 
    ? 'hero-heading' 
    : variant === 'section' 
      ? 'section-heading' 
      : '';
  
  return (
    <Tag 
      className={`${variantClass} ${className}`} 
      {...props}
    >
      {children}
    </Tag>
  );
}

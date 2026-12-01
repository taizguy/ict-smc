import React from 'react';

export interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  y?: number;
  threshold?: number | 'some' | 'all';
  once?: boolean;
  id?: string;
  style?: React.CSSProperties;
  immediate?: boolean;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  className = '',
  id,
  style,
}) => (
  <div id={id} style={style} className={className}>
    {children}
  </div>
);

export default ScrollReveal;

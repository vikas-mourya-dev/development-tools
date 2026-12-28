import React from 'react';

type Variant = 'primary' | 'secondary' | 'ghost';

export interface ButtonProps extends React.ComponentProps<'button'> {
  variant?: Variant;
  size?: 'md' | 'sm';
  iconOnly?: boolean;
}

export function Button({ variant = 'secondary', size = 'md', iconOnly, className = '', type = 'button', ...rest }: ButtonProps) {
  const classes = ['btn', `btn--${variant}`, size === 'sm' && 'btn--sm', iconOnly && 'btn--icon', className];
  return <button type={type} className={classes.filter(Boolean).join(' ')} {...rest} />;
}

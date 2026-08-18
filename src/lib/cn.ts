import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind classes with conflict resolution.
 *
 * Variadic by necessity — this is the one helper in the codebase that does not
 * take a named-parameter object, because every call site passes a class list.
 * Dynamic classes must use clsx's object notation rather than ternaries:
 *
 *   cn('border-line', { 'border-signal': isActive, 'opacity-40': isDisabled })
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export type { ClassValue };

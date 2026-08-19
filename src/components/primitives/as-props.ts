import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  HTMLAttributes,
  ReactNode,
  Ref,
} from 'react';

/**
 * Discriminated `as` props for layout primitives.
 *
 * `as: 'a'` requires `href`. `as: 'button'` defaults `type="button"` at
 * runtime. Other elements reject both.
 */

export type ButtonType = 'button' | 'submit' | 'reset';

type SharedLayout = {
  className?: string;
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
};

export type PolymorphicAsProps<Element extends string, Extra extends object = object> =
  | (SharedLayout &
      Extra &
      HTMLAttributes<HTMLElement> & {
        as?: Exclude<Element, 'a' | 'button'>;
        href?: never;
        type?: never;
      })
  | (SharedLayout &
      Extra &
      Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | keyof SharedLayout> & {
        as: 'a';
        href: string;
        type?: never;
      })
  | (SharedLayout &
      Extra &
      Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | keyof SharedLayout> & {
        as: 'button';
        type?: ButtonType;
        href?: never;
      });

export function withButtonType<Props extends { type?: ButtonType }>({
  as,
  props,
}: {
  as: string;
  props: Props;
}): Props {
  if (as !== 'button') return props;
  return { ...props, type: props.type ?? 'button' };
}

/**
 * The primitives layer.
 *
 * Feature code imports from here and nowhere deeper:
 *   import { HStack, Panel, Text } from '@/components/primitives';
 *
 * Every primitive is a server component. None of them opt into `'use client'`,
 * so they compose freely inside RSC; wrap them in your own client island when
 * you need interactivity.
 */

export { Box, type BoxProps, type BoxElement } from './Box';
export { HStack, type HStackProps } from './HStack';
export { VStack, type VStackProps } from './VStack';
export { stackVariants, type StackVariantProps } from './stack-variants';

export { Text, textVariants, type TextProps, type TextElement, type TextVariant } from './Text';
export { Icon, type IconProps } from './Icon';

export {
  Panel,
  PanelHeader,
  PanelBody,
  PanelFooter,
  PanelTicks,
  type PanelProps,
  type PanelHeaderProps,
  type PanelBodyProps,
  type PanelFooterProps,
  type PanelTicksProps,
  type PanelStatus,
  type PanelTone,
  type PanelElevation,
  type PanelPadding,
} from './Panel';

export { StatusPill, type StatusPillProps } from './StatusPill';
export { Chip, type ChipProps, type ChipElement } from './Chip';
export { Gauge, type GaugeProps } from './Gauge';
export { Divider, type DividerProps } from './Divider';
export { Scanline, type ScanlineProps } from './Scanline';

export { TONES, type Tone, type TextTone } from './tone';

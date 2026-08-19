import { Box, Text } from '@/components/primitives';

import { OperatorTerminal } from './OperatorTerminal';

/**
 * Terminal sits last. Closed below `xl` so the form is the thing you reach;
 * always visible from `xl` up. One `details` tree — CSS, not a media-query
 * swap — so the server HTML and the desktop paint are the same element.
 */
export function OperatorTerminalBay() {
  return (
    <Box as="details" className="group min-w-0">
      <Box
        as="summary"
        className="border-line bg-surface-raised rounded-panel cursor-pointer border px-5 py-4 xl:hidden"
      >
        <Text variant="name" as="span">
          Operator terminal
        </Text>
      </Box>
      <Box className="hidden pt-4 group-open:block xl:block xl:pt-0">
        <OperatorTerminal />
      </Box>
    </Box>
  );
}

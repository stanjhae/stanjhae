import { Subscribe } from './primitives/Subscribe';
import { mdiRss } from '@mdi/js';
import { identity } from '@/data/identity';
import { Box } from './primitives/Box';
import { Icon } from './primitives/Icon';
import { Copy } from './Controls';

export function Follow() {
  return (
    <Box as="section" id="follow" className="follow wrap pad">
      <Box>
        <Box as="h2">
          Follow the <Box as="em">evolution.</Box>
        </Box>
        <Box as="p">A note when I’ve made something worth sharing. No fixed schedule.</Box>
      </Box>
      <Box>
        <Subscribe contact={identity.email} />
        <Box className="actions">
          <Box as="a" href="/rss.xml" className="action">
            <Icon path={mdiRss} /> Open feed
          </Box>
          <Copy path="/rss.xml" label="Copy feed URL" />
        </Box>
      </Box>
    </Box>
  );
}

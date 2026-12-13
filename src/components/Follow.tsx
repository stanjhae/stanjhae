import { mdiArrowTopRight, mdiRss } from '@mdi/js';
import { identity } from '@/data/identity';
import { Box } from './primitives/Box';
import { Icon } from './primitives/Icon';
import { Copy } from './Controls';

export function Follow() {
  const destination = process.env.NEWSLETTER_SIGNUP_URL;
  const hosted = destination?.startsWith('https://');
  const request =
    'mailto:' +
    identity.email +
    '?subject=' +
    encodeURIComponent('Follow stanjhae') +
    '&body=' +
    encodeURIComponent(
      'Please add this email address to your list for occasional updates about your writing and creations. I understand I can reply to unsubscribe.',
    );
  return (
    <Box as="section" id="follow" className="follow wrap pad">
      <Box>
        <Box as="h2">
          Follow the <Box as="em">evolution.</Box>
        </Box>
        <Box as="p">A note when I’ve made something worth sharing. No fixed schedule.</Box>
      </Box>
      <Box>
        <Box as="a" className="join" href={hosted ? destination! : request}>
          {hosted ? 'Subscribe by email' : 'Request email updates'} <Icon path={mdiArrowTopRight} />
        </Box>
        <Box as="p">
          {hosted
            ? 'Confirm your address on the signup page.'
            : 'Send the draft in your mail app to request a place on the list. Requests are handled manually. Reply to unsubscribe.'}
        </Box>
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

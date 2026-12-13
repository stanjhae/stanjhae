import Link from 'next/link';
import { Box } from '@/components/primitives/Box';
import { Head } from '@/components/Editorial';
import { catalogue, href } from '@/data/catalogue';
import { meta } from '@/lib/metadata';
export const metadata = meta({
  title: 'The Unfinished',
  description: 'Open questions behind the things still taking shape.',
  path: '/unfinished',
});
const questions = [
  { id: 'oops', question: 'What does a character do when you hand the controls to the audience?' },
  {
    id: 'nature',
    question: 'Which of the things we take for granted would survive a second look?',
  },
  { id: 'ravevar', question: 'What would I want from a record label if I were its first artist?' },
];
export default function Unfinished() {
  return (
    <Box className="wrap inner">
      <Head
        first="The"
        last="Unfinished"
        description="A few questions I’m still working on. Each one has a project attached."
      />
      {questions.map(({ id, question }, i) => {
        const entry = catalogue.find((item) => item.id === id);
        return (
          entry && (
            <Link href={href(entry)} key={id} className="question">
              <Box as="span" className="label">
                0{i + 1} / {entry.title}
              </Box>
              <Box as="h2">{question}</Box>
              <Box as="span" aria-hidden="true">
                ↗
              </Box>
            </Link>
          )
        );
      })}
    </Box>
  );
}

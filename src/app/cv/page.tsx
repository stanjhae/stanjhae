import { Box } from '@/components/primitives/Box';
import { Print } from '@/components/Controls';
import { Head } from '@/components/Editorial';
import { sortCareerLedger, allDeployments } from '@/data/deployments';
import { systems } from '@/data/systems';
import { education } from '@/data/education';
import { arsenalCategories } from '@/data/arsenal';
import { identity } from '@/data/identity';
import { formatDateRange, formatMonthStamp } from '@/lib/format';
import { meta } from '@/lib/metadata';
export const metadata = meta({
  title: 'Professional history',
  description: 'Chijindu Stanley Orji’s engineering work, leadership, ventures and education.',
  path: '/cv',
});
const labels = { primary: 'Employment', advisory: 'Advisory', venture: 'Venture' };
export default function CV() {
  return (
    <Box className="wrap inner cv">
      <Head first="Professional" last="history" />
      <Box className="cv-by">
        <Box as="h2">{identity.name}</Box>
        <Print />
      </Box>
      {sortCareerLedger({ deployments: allDeployments }).map((d) => (
        <Box as="section" key={d.id} className="spread">
          <Box>
            <Box as="p" className="label">
              {labels[d.kind]}
            </Box>
            <Box as="p">{formatDateRange(d)}</Box>
          </Box>
          <Box>
            <Box as="h2">{d.company}</Box>
            <Box as="p">
              {d.role} · {d.location}
            </Box>
            {d.summary && <Box as="p">{d.summary}</Box>}
            <Box as="ul">
              {d.highlights.map((item) => (
                <Box as="li" key={item}>
                  {item}
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      ))}
      <Box as="section" id="builds" className="spread">
        <Box as="h2">Selected builds</Box>
        <Box>
          {systems.map((s) => (
            <Box as="details" key={s.id}>
              <Box as="summary">
                {s.name} {s.date && ' · ' + formatMonthStamp({ stamp: s.date })}
              </Box>
              <Box as="p">{s.description}</Box>
            </Box>
          ))}
        </Box>
      </Box>
      <Box as="section" id="skills" className="spread">
        <Box as="h2">Technical skills</Box>
        <Box>
          {arsenalCategories.map((c) => (
            <Box key={c.id}>
              <Box as="h3" className="label">
                {c.label}
              </Box>
              <Box as="p">{c.items.join(', ')}</Box>
            </Box>
          ))}
        </Box>
      </Box>
      <Box as="section" className="spread">
        <Box as="h2">Education</Box>
        <Box>
          {education.map((e) => (
            <Box key={e.id}>
              <Box as="h3">{e.institution}</Box>
              <Box as="p">
                {e.credential} · {formatDateRange(e)}
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

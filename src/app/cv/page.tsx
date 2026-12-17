import Link from 'next/link';
import { Box } from '@/components/primitives/Box';
import { Print } from '@/components/Controls';
import { Recording } from '@/components/Recording';
import { sortCareerLedger, allDeployments } from '@/data/deployments';
import { results } from '@/data/results';
import { education } from '@/data/education';
import { arsenalCategories } from '@/data/arsenal';
import { identity } from '@/data/identity';
import { formatDateRange } from '@/lib/format';
import { meta } from '@/lib/metadata';
export const metadata = meta({
  title: 'Stanjhae Orji — Software Engineer & Former CTO',
  image: '/art/cavalry.jpg',
  description: 'Chijindu Stanley Orji’s engineering work, leadership, ventures and education.',
  path: '/cv',
});
const labels = { primary: 'Employment', advisory: 'Advisory', venture: 'Venture' };

function Actions() {
  return (
    <Box className="actions cv-actions">
      <Box as="a" className="download" download href="/Chijindu-Stanley-Orji-CV.pdf">
        Download CV (PDF) ↓
      </Box>
      <Box as="a" className="action" href={'mailto:' + identity.email}>
        Email me ↗
      </Box>
    </Box>
  );
}
export default function CV() {
  const hiring = identity.availableForWork;
  const roles = sortCareerLedger({ deployments: allDeployments });
  const sections = [
    {
      id: 'experience',
      title: 'Professional Experience',
      entries: roles.filter((role) => role.kind !== 'venture'),
    },
    {
      id: 'founder',
      title: 'Founder Experience',
      entries: roles.filter((role) => role.kind === 'venture'),
    },
  ];
  return (
    <Box className="wrap inner cv">
      <Box className="cv-intro">
        <Box>
          <Box as="p" className="label accent">
            Stanjhae Orji
          </Box>
          <Box as="h1">{identity.name}</Box>
          <Box as="p" className="profession">
            Software engineer · Former CTO at OXygean
          </Box>
          <Box as="p">
            I’ve been writing software since 2014. Since then, I’ve led engineering teams,
            architected platforms and shipped products used across hundreds of thousands of devices.
          </Box>
          <Box as="p">I’ve been a founder, a technical lead and a CTO. I still write code.</Box>
          <Box as="p">
            {identity.location}
            {hiring && (
              <Box as="span" className="search">
                {' '}
                · Available immediately · Open to remote work and relocation
              </Box>
            )}
          </Box>
          <Box as="a" className="email" href={'mailto:' + identity.email}>
            {identity.email}
          </Box>
          <Actions />
        </Box>
        {hiring && (
          <Box className="search roles">
            <Box as="h2" className="label">
              Roles I’m looking for
            </Box>
            <Box as="p">
              <Box as="strong">Engineering</Box> Founding Engineer, Staff Engineer, Principal
              Engineer, Forward Deployed Engineer
            </Box>
            <Box as="p">
              <Box as="strong">Leadership</Box> Head of Engineering, hands-on CTO
            </Box>
          </Box>
        )}
      </Box>
      <Box as="dl" className="results" aria-label="Selected results">
        {results.map(({ label, value }) => (
          <Box key={label}>
            <Box as="dt">{label}</Box>
            <Box as="dd">{value}</Box>
          </Box>
        ))}
      </Box>
      <Box as="a" href="#experience" className="action skip-cv">
        Skip to experience ↓
      </Box>
      {hiring && <Recording placement="cv" />}
      <Box as="section" id="builds">
        <Box as="h2">Selected engineering work</Box>
        <Box className="evidence">
          <Box>
            <Box as="h3">Marketplace infrastructure</Box>
            <Box as="p">
              I founded <Link href="/ventures/hiitown">Hiitown</Link> and built the infrastructure
              for ticketing, payments and merchant operations. Partner brands use the same services
              to run their own storefronts.
            </Box>
          </Box>
          <Box>
            <Box as="h3">Android TV</Box>
            <Box as="p">
              At Voizzit IndiaFirst, our team needed TeachBuddy lessons to work without a steady
              connection. As technical lead, I worked on offline sync and encrypted storage so
              students could keep learning.
            </Box>
          </Box>
          <Box>
            <Box as="h3">Payments</Box>
            <Box as="p">
              At Cashew, our engineers worked with product and design on both sides of checkout. My
              focus was the frontend for shoppers paying in instalments and the tools merchants used
              to manage content.
            </Box>
          </Box>
          <Box>
            <Box as="h3">Asset tracking</Box>
            <Box as="p">
              At Track24, we built maps that let customers follow assets in real time. I worked on
              the Mapbox views as a developer and later led the frontend team that shipped Atlas V1.
            </Box>
          </Box>
        </Box>
        <Link className="action" href="/ventures">
          Explore all projects →
        </Link>
      </Box>
      {sections.map(({ id, title, entries }) => (
        <Box key={id} className="career-group">
          <Box as="h2" id={id} tabIndex={-1}>
            {title}
          </Box>
          {entries.map((d) => (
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
        </Box>
      ))}
      {!hiring && <Recording placement="cv" />}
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

      <Box className="profiles">
        <Box as="a" href={identity.github}>
          github.com/stanjhae
        </Box>
        <Box as="a" href={identity.linkedin}>
          linkedin.com/in/stanjhae
        </Box>
      </Box>
      <Actions />
      <Print />
    </Box>
  );
}

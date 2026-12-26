import { careerPathBadge, certificates, credlyProfile } from '../src/data/certificates.js';
import { education } from '../src/data/education.js';
import { links, profile } from '../src/data/profile.js';
import { currentLearning, skillGroups } from '../src/data/skills.js';

const current = education.find((entry) => entry.id === 'mca');
const before = education.find((entry) => entry.id === 'bsc');

const credential = (name, organisation, url) => ({
  '@type': 'EducationalOccupationalCredential',
  name,
  recognizedBy: { '@type': 'Organization', name: organisation },
  ...(url && { url }),
});

/** schema.org description of the page. Biswa is a student, so no employer or job is claimed. */
export function structuredData(site) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: site,
    mainEntity: {
      '@type': 'Person',
      '@id': `${site}#person`,
      name: profile.name,
      alternateName: profile.initials,
      url: site,
      image: `${site}images/social-card.jpg`,
      description: `${profile.title}. ${profile.intro}`,
      email: `mailto:${profile.email}`,
      address: { '@type': 'PostalAddress', addressLocality: 'Bhubaneswar', addressRegion: 'Odisha', addressCountry: 'IN' },
      affiliation: { '@type': 'CollegeOrUniversity', name: current.school },
      alumniOf: { '@type': 'CollegeOrUniversity', name: before.school },
      knowsAbout: [...new Set([...skillGroups.flatMap((group) => group.skills.map((skill) => skill.name)), ...currentLearning.map((entry) => entry.topic)])],
      hasCredential: [
        ...certificates.map((c) => credential(c.title, c.program, c.verificationUrl)),
        credential(careerPathBadge.title, careerPathBadge.issuer, careerPathBadge.verificationUrl),
      ],
      sameAs: [links.github, links.linkedin, links.leetcode, links.codeforces, links.codechef, credlyProfile],
    },
  };
}

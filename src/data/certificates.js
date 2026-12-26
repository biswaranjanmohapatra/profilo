/*
 * Every certificate on the site comes from this list. Titles, dates and IDs are copied
 * from the original PDFs. To add one, see "Add a new certificate" in README.md.
 *
 * `downloadFilename` is the name of the PDF in public/certificates/pdf. Vercel sends that name along,
 * and browsers prefer it to the one on the link. `slug` names the pictures: previews/<slug>.webp
 * `verificationUrl` is only set where the issuer's own page confirms the credential.
 */

export const RECIPIENT = 'Biswa Ranjan Mohapatra';
export const PROGRAM = 'Cisco Networking Academy';
export const INSTITUTION = 'Odisha University of Technology and Research';

export const CERTIFICATE_CATEGORIES = [
  'Networking',
  'Cybersecurity',
  'Artificial Intelligence',
  'Data Science',
  'Programming',
];

const entries = [
  {
    slug: 'cybersecurity-essentials',
    title: 'Cybersecurity Essentials',
    category: 'Cybersecurity',
    completionDate: '2026-05-27',
    credentialId: 'c9624f5e-03a7-44a8-82f7-80ec0cce143a',
    downloadFilename: 'Biswa_Ranjan_Mohapatra_Cybersecurity_Essentials.pdf',
    verificationUrl: null,
  },
  {
    slug: 'ccna-switching-routing-wireless',
    title: 'CCNA: Switching, Routing, and Wireless Essentials',
    category: 'Networking',
    completionDate: '2026-05-26',
    credentialId: '06a1cd21-82f4-45be-b03e-a680b5d33780',
    downloadFilename: 'Biswa_Ranjan_Mohapatra_CCNA_Switching_Routing_Wireless_Essentials.pdf',
    verificationUrl: 'https://www.credly.com/badges/68ece43b-6c94-452d-b9ea-2c928b7136d1',
  },
  {
    slug: 'ccna-enterprise-networking',
    title: 'CCNA: Enterprise Networking, Security, and Automation',
    category: 'Networking',
    completionDate: '2026-05-26',
    credentialId: '490d4901-0540-4bd9-9175-e50be4ff3200',
    downloadFilename: 'Biswa_Ranjan_Mohapatra_CCNA_Enterprise_Networking_Security_Automation.pdf',
    verificationUrl: 'https://www.credly.com/badges/6a516843-cbcc-4e65-8089-cacc9feb3739',
  },
  {
    slug: 'ccna-introduction-to-networks',
    title: 'CCNA: Introduction to Networks',
    category: 'Networking',
    completionDate: '2026-05-26',
    credentialId: '1e962535-a215-4da5-b654-db45d56b88ad',
    downloadFilename: 'Biswa_Ranjan_Mohapatra_CCNA_Introduction_to_Networks.pdf',
    verificationUrl: 'https://www.credly.com/badges/07a76aec-ada2-41de-b6c7-079276409ffa',
  },
  {
    slug: 'introduction-to-modern-ai',
    title: 'Introduction to Modern AI',
    category: 'Artificial Intelligence',
    completionDate: '2026-05-14',
    credentialId: 'f242c3ac-0dca-41c1-b087-337cfedb29be',
    downloadFilename: 'Biswa_Ranjan_Mohapatra_Introduction_to_Modern_AI.pdf',
    verificationUrl: 'https://www.credly.com/badges/11db9817-379b-4699-a771-1d9f445a6833',
  },
  {
    slug: 'introduction-to-data-science',
    title: 'Introduction to Data Science',
    category: 'Data Science',
    completionDate: '2026-05-14',
    credentialId: 'b07df185-50e1-4ac3-825d-97b8a26f3aa7',
    downloadFilename: 'Biswa_Ranjan_Mohapatra_Introduction_to_Data_Science.pdf',
    verificationUrl: 'https://www.credly.com/badges/cf92295c-dfed-430a-af74-a501ced817a9',
  },
  {
    slug: 'python-essentials-2',
    title: 'Python Essentials 2',
    category: 'Programming',
    completionDate: '2026-05-14',
    credentialId: '2a22e0c6-b19b-4834-a952-b7a5b1e46dae',
    downloadFilename: 'Biswa_Ranjan_Mohapatra_Python_Essentials_2.pdf',
    verificationUrl: 'https://www.credly.com/badges/06899e37-b248-488d-ab7e-eb800fb5d8da',
  },
  {
    slug: 'apply-ai-customer-reviews',
    title: 'Apply AI: Analyze Customer Reviews',
    category: 'Artificial Intelligence',
    completionDate: '2026-05-14',
    credentialId: '690c1ce0-c184-4d75-9fd7-414cfc63f886',
    downloadFilename: 'Biswa_Ranjan_Mohapatra_Apply_AI_Analyze_Customer_Reviews.pdf',
    verificationUrl: 'https://www.credly.com/badges/d7cdca8b-f7aa-415f-8760-fc61335dc0fd',
    verificationNote: 'Cisco has since renamed this badge “Find Insights with AI” on Credly.',
  },
  {
    slug: 'python-essentials-1',
    title: 'Python Essentials 1',
    category: 'Programming',
    completionDate: '2026-04-28',
    credentialId: '582126b7-50ca-42b6-ad47-a26caa0cd675',
    downloadFilename: 'Biswa_Ranjan_Mohapatra_Python_Essentials_1.pdf',
    verificationUrl: 'https://www.credly.com/badges/a3628463-09d8-458a-9ed9-f40a71567ae8',
  },
];

export const certificates = entries.map((entry) => ({
  id: entry.slug,
  program: PROGRAM,
  institution: INSTITUTION,
  recipient: RECIPIENT,
  thumbnail: `/certificates/previews/${entry.slug}-thumb.webp`,
  preview: `/certificates/previews/${entry.slug}.webp`,
  pdfUrl: `/certificates/pdf/${entry.downloadFilename}`,
  ...entry,
}));

export const certificateArchive = {
  url: '/certificates/Biswa_Ranjan_Mohapatra_All_Certificates.zip',
  downloadFilename: 'Biswa_Ranjan_Mohapatra_All_Certificates.zip',
  size: '1.7 MB', // checked against the file by `npm test`
};

/** Pixel size of the preview images, so the page can reserve their space. */
export const PREVIEW_SIZE = { width: 1860, height: 1260 };
export const THUMB_SIZE = { width: 744, height: 504 };

/**
 * A separate credential, not one of the PDFs: Credly lists the full career path as its own
 * badge, issued by Cisco after a comprehensive exam. The PDF supplied under that name is the
 * "Cybersecurity Essentials" course certificate above, so the two are never merged.
 */
export const careerPathBadge = {
  title: 'Junior Cybersecurity Analyst Career Path',
  issuer: 'Cisco',
  issuedOn: '2026-05-27',
  detail: 'Passed the Cisco Networking Academy comprehensive exam (pass mark 70%).',
  verificationUrl: 'https://www.credly.com/badges/4cdec1b2-4714-4139-942a-e88a9c429f87',
};

export const credlyProfile = 'https://www.credly.com/users/biswa-ranjan-mohapatra.2a5a96dd';

export function countByCategory(list = certificates) {
  return CERTIFICATE_CATEGORIES.map((name) => ({
    name,
    count: list.filter((c) => c.category === name).length,
  }));
}

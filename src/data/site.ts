export interface NavItem {
  label: string;
  href: string;
}

const launchDate = '2026-09-18T13:30:00Z';
const countdownOrigin = '2026-03-30T12:00:00Z';

export const site = {
  name: 'Dispatchline',
  legalName: 'Dispatchline Release Dispatch Preview',
  url: 'https://dispatchline.example',
  email: 'ops@dispatchline.example',
  description:
    'Dispatchline is an Astro coming-soon page styled like a release dispatch tape with a truthful countdown, local launch conversion, and plain-text launch output.',
  socialImage: '/og-dispatchline.svg',
  launchDate,
  countdownOrigin,
  launchDisplay: '18 Sep 2026, 13:30 UTC',
  timezoneLabel: 'UTC',
  loopParam: 'loop',
  speedParam: 'speed',
  plainTextTitle: 'Dispatchline release dispatch',
  plainTextSummary:
    'Plain-text launch summary for chat, issues, tickets, or email handoff.',
  heroEyebrow: 'Release dispatch',
  heroTitle: 'One clean release tape for the whole launch handoff.',
  heroCopy:
    'Dispatchline keeps the pre-launch surface practical: a truthful countdown, a local time conversion, and a plain-text summary you can copy or download without reformatting anything.',
  heroNote:
    'Production stops at zero. For local QA, append ?loop=1 or ?loop=1&speed=90 to keep the same interval moving forward.',
  primaryCta: {
    label: 'Download launch.txt',
    href: '/launch.txt'
  },
  secondaryCta: {
    label: 'Open status feed',
    href: '/launch-status.json'
  },
  tertiaryCta: {
    label: 'Request dispatch note',
    href: 'mailto:ops@dispatchline.example?subject=Dispatchline%20release%20dispatch'
  },
  nav: [
    { label: 'Dispatch', href: '#dispatch' },
    { label: 'Footer', href: '#footer' }
  ] satisfies NavItem[],
  footerItems: [
    { label: 'Launch date', value: '18 Sep 2026' },
    { label: 'Format', value: 'TXT + JSON' },
    { label: 'Mode', value: 'Static ready' }
  ],
  plainSummaryLines: [
    'Project: Dispatchline',
    'Mode: Release dispatch tape',
    'Primary export: /launch.txt',
    'Secondary export: /launch-status.json',
    'Support: ops@dispatchline.example'
  ]
} as const;

export const countdownDurationMs =
  new Date(site.launchDate).getTime() - new Date(site.countdownOrigin).getTime();

export function absoluteUrl(path: string): string {
  return new URL(path, site.url).toString();
}

import type { APIRoute } from 'astro';
import { site } from '../data/site';

export const GET: APIRoute = () => {
  const lines = [
    site.plainTextTitle,
    site.plainTextSummary,
    '',
    ...site.plainSummaryLines,
    `Launch (UTC): ${site.launchDisplay}`,
    `Project URL: ${site.url}`
  ];

  return new Response(`${lines.join('\n')}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': 'inline; filename="dispatchline-launch.txt"'
    }
  });
};

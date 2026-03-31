import type { APIRoute } from 'astro';
import { site } from '../data/site';

export const GET: APIRoute = () =>
  Response.json({
    name: site.name,
    launchDate: site.launchDate,
    launchDisplay: site.launchDisplay,
    timezone: site.timezoneLabel,
    loopParam: site.loopParam,
    speedParam: site.speedParam,
    status: 'scheduled',
    features: ['launch-txt', 'copy-plain-summary', 'local-launch-conversion'],
    description: site.description
  });

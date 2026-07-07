/**
 * `/llms-full.ru.txt` — full Russian content dump (docs/03 §5.3).
 * Thin wrapper over the shared builder; the English twin lives beside it.
 */

import type { APIRoute } from 'astro';
import { buildLlmsFull } from '../lib/md-export';

export const GET: APIRoute = async ({ site }) => {
  const body = await buildLlmsFull('ru', site);
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

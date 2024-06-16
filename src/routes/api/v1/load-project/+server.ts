import { error } from '@sveltejs/kit';
import projekte from '../../../../../static/upload/projekte.json';



/** @type {import('./$types').RequestHandler} */
export function GET({ url }) {
  const id = url.searchParams.get('id');
  const name = url.searchParams.get('name');

  if (id) {
    const projekt = projekte.find((p: { id: string })=> p.id === id);
    if (projekt) {
      return new Response(JSON.stringify(projekt), {
        headers: { 'Content-Type': 'application/json' }
      });
    } else {
      return new Response('Kein Projekt gefunden', { status: 404 });
    }
  }

  if (name) {
    const projekt = projekte.find ((p: { name: string })=> p.name === name);
    if (projekt) {
      return new Response(JSON.stringify(projekt), {
        headers: { 'Content-Type': 'application/json' }
      });
    } else {
      return new Response('Kein Projekt gefunden', { status: 404 });
    }
  }

  throw error(400, 'either name or id is required');
}
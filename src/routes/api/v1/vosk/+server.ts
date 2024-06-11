import type { RequestHandler } from '@sveltejs/kit';
import websocket from 'ws';
import fs from 'fs';

process.on('uncaughtException', (err) => {
	console.error('Unbehandelter Fehler:', err);
});

/**
 * This endpoint compares two texts and returns a JSON of every word and its comparison status which can be either 'ok', 'wrong in audio, should be ...', 'missing in audio' or 'extra in audio'.
 *
 * @param {Request} the request sent to the server containing the two texts to compare in the body
 * @returns {Response} the response code including message from the server
 */
export const POST: RequestHandler = async ({ request }) => {
	const body = await request.json();

	// Disabled for testing
	/*if (!body.skript || !body.audio) {
		return new Response('Missing skript or audio in request', { status: 400 });
	}*/

	const ws = new websocket('ws://141.57.8.206:2700/');

	ws.on('open', function open() {
		var readStream = fs.createReadStream('static/test.wav');
		readStream.on('data', function (chunk) {
			ws.send(chunk);
		});
		readStream.on('end', function () {
			ws.send('{"eof" : 1}');
		});
	});

	ws.on('message', function incoming(data) {
		// Konvertieren Sie den Buffer in einen lesbaren String
		const jsonString = data.toString('utf8');
		// Parsen Sie die JSON-Daten
		const jsonData = JSON.parse(jsonString);

		// Verarbeiten Sie die empfangenen Daten
		console.log(jsonData);
	});

	ws.on('close', function close() {
		process.exit();
	});

	return new Response('ok', {
		status: 200,
		headers: { 'Content-Type': 'application/json' }
	});
};

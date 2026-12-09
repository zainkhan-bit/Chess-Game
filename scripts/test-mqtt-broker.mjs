// Local MQTT-over-WebSocket broker used only by the end-to-end tests, in place of the public brokers
// that the relay route of online play uses in production.
import http from 'node:http';
import { Aedes } from 'aedes';
import { WebSocketServer, createWebSocketStream } from 'ws';

const port = Number(process.env.PORT ?? 8883);
const aedes = await Aedes.createBroker();
const server = http.createServer((_req, res) => res.end('mqtt test broker'));
const wss = new WebSocketServer({ server, path: '/mqtt' });
wss.on('connection', (socket, req) => aedes.handle(createWebSocketStream(socket), req));
server.listen(port, '127.0.0.1', () => console.log(`MQTT test broker on ws://127.0.0.1:${port}/mqtt`));

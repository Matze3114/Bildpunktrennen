const express = require('express');
const cors = require('cors');
const { WebSocketServer } = require('ws');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log('Backend läuft auf Port', PORT);
}); 

const SIZE = 100;
const board = Array.from({ length: SIZE }, () =>
  Array.from({ length: SIZE }, () => '#FFFFFF')
);


app.get('/board', (req, res) => {
    res.json(board);
});

const server = app.listen(PORT, () => {
    console.log('Backend läuft auf http://localhost:' + PORT);
});

const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
    console.log('Client verbunden');

    ws.send(JSON.stringify({ type: 'full', board }));

    ws.on('message', (msg) => {
        try {
            const data = JSON.parse(msg);
            if (data.type === 'pixel') {
                const { x, y, color } = data;
                if (
                    x >= 0 && x < SIZE &&
                    y >= 0 && y < SIZE &&
                    typeof color === 'string'
                ){
                    board[y][x] = color;

                    const payload = JSON.stringify({
                        type: 'pixel',
                        x, y, color
                    });
                    wss.clients.forEach(client => {
                        if (client.readyState === 1) {
                            client.send(payload);
                        }
                    });
                }
            }
        } catch (e) {
            console.error('Fehlerhafte Nachricht', e);
        }
    });
});
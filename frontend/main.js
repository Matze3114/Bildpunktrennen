const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const socket = new WebSocket('ws://localhost:3000');

socket.addEventListener('open', () => {
    console.log('Mit Backend verbunden');
});

socket.addEventListener('message', (event) => {
    const data = JSON.parse(event.data);

    if (data.type === 'full') {
        const board = data.board;
        for (let y = 0; y < board.length; y++) {
            for (let x = 0; x < board[y].length; x++) {
                drawPixel(x, y, board[y][x]);   // FIXED
            }
        }
    }

    if (data.type === 'pixel') {
        drawPixel(data.x, data.y, data.color);
    }
});

function sendPixel(x, y, color) {
    if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({
            type: 'pixel',   // FIXED
            x, y, color
        }));
    }
}

const SIZE = 100;
const PIXEL_SIZE = 8;

const colors = [
    '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF',
    '#FFFF00', '#FF00FF', '#00FFFF'
];

let currentColor = colors[0];

canvas.style.width = (SIZE * PIXEL_SIZE) + 'px';
canvas.style.height = (SIZE * PIXEL_SIZE) + 'px';

const paletteDiv = document.getElementById('palette');

colors.forEach(c => {
    const div = document.createElement('div');
    div.className = 'color';
    div.style.backgroundColor = c;
    div.addEventListener('click', () => {
        currentColor = c;
    });
    paletteDiv.appendChild(div);
});

function drawPixel(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 1, 1);
}

canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = Math.floor((e.clientX - rect.left) * scaleX);
    const y = Math.floor((e.clientY - rect.top) * scaleY);

    drawPixel(x, y, currentColor);
    sendPixel(x, y, currentColor);
});

ctx.fillStyle = '#FFFFFF';
ctx.fillRect(0, 0, SIZE, SIZE);

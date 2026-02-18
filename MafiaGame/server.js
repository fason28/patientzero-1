// server.js
const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const path = require('path');
const logger = require('pino')(require('pino').destination({ sync: false }));

app.use(express.static('public'));

// 1. GAME DATA (Hardcoded for now - you can add a database later)
// In a real app, you would add all your classmates here.
let players = {
    "uuid-1": { name: "Alex (You)", role: "MAFIA", isAlive: true, alibi: false },
    "uuid-2": { name: "Sarah (You)", role: "DOCTOR", isAlive: true, alibi: false },
    "uuid-3": { name: "John (You)", role: "CITIZEN", isAlive: true, alibi: false }
};

let libraryCode = "145"; // The answer to today's puzzle

// 2. ROUTE: The "Magic Link" Handler
// Students access: localhost:3000/?id=uuid-1
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/index.html'));
});

// 3. REAL-TIME CONNECTION
io.on('connection', (socket) => {

    // When a student joins, they send their ID
    socket.on('join', (id) => {
        const player = players[id];
        if (!player) return; // Invalid ID

        const currentHour = new Date().getHours();
        // RULE: Night is between 6 PM (18) and 6 AM (6)
        const isNight = (currentHour >= 18 || currentHour < 6);

        // SEND INITIAL STATE TO PHONE
        socket.emit('gameState', {
            player: player,
            isNight: isNight
        });
    });

    // MAFIA KILL VOTE
    socket.on('mafiaVote', (targetId) => {
        logger.info(`Kill vote cast for: ${targetId}`);
        // Add logic here to count votes
    });

    // LIBRARY ALIBI ATTEMPT
    socket.on('submitCode', (data) => {
        if (data.code === libraryCode) {
            players[data.id].alibi = true;
            socket.emit('alibiSuccess', "ALIBI VERIFIED: You were at the library.");
        } else {
            socket.emit('alibiFail', "ACCESS DENIED: Incorrect Code.");
        }
    });
});

// START SERVER
http.listen(3000, () => {
    logger.info('Mafia Server running on http://localhost:3000');
    logger.info('Test Links:');
    logger.info('Mafia View: http://localhost:3000/?id=uuid-1');
    logger.info('Doctor View: http://localhost:3000/?id=uuid-2');
    logger.info('Citizen View: http://localhost:3000/?id=uuid-3');
});

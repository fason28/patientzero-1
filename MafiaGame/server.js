// server.js
const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const path = require('path');
const db = require('./db');

app.use(express.static('public'));

// 2. ROUTE: The "Magic Link" Handler
// Students access: localhost:3000/?id=uuid-1
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/index.html'));
});

// 3. REAL-TIME CONNECTION
io.on('connection', (socket) => {

    // When a student joins, they send their ID
    socket.on('join', async (id) => {
        try {
            const player = await db.getPlayer(id);
            if (!player) return; // Invalid ID

            const currentHour = new Date().getHours();
            // RULE: Night is between 6 PM (18) and 6 AM (6)
            const isNight = (currentHour >= 18 || currentHour < 6);

            // SEND INITIAL STATE TO PHONE
            socket.emit('gameState', {
                player: player,
                isNight: isNight
            });
        } catch (err) {
            console.error('Error in join:', err);
        }
    });

    // MAFIA KILL VOTE
    socket.on('mafiaVote', (targetId) => {
        console.log(`Kill vote cast for: ${targetId}`);
        // Add logic here to count votes
    });

    // LIBRARY ALIBI ATTEMPT
    socket.on('submitCode', async (data) => {
        try {
            const libraryCode = await db.getConfig('libraryCode');
            if (data.code === libraryCode) {
                await db.updateAlibi(data.id, true);
                socket.emit('alibiSuccess', "ALIBI VERIFIED: You were at the library.");
            } else {
                socket.emit('alibiFail', "ACCESS DENIED: Incorrect Code.");
            }
        } catch (err) {
            console.error('Error in submitCode:', err);
        }
    });
});

// START SERVER
async function startServer() {
    try {
        await db.init();
        http.listen(3000, () => {
            console.log('Mafia Server running on http://localhost:3000');
            console.log('Test Links:');
            console.log('Mafia View: http://localhost:3000/?id=uuid-1');
            console.log('Doctor View: http://localhost:3000/?id=uuid-2');
            console.log('Citizen View: http://localhost:3000/?id=uuid-3');
        });
    } catch (err) {
        console.error('Failed to start server:', err);
    }
}

startServer();

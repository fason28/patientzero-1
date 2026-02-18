const io = require('socket.io-client');
const socket = io('http://localhost:3000');

socket.on('connect', () => {
    console.log('Connected to server');

    console.log('Testing join with uuid-1...');
    socket.emit('join', 'uuid-1');
});

socket.on('gameState', (data) => {
    console.log('Received gameState:', data);
    if (data.player && data.player.id === 'uuid-1' && data.player.name === 'Alex (You)') {
        console.log('join SUCCESS');

        console.log('Testing submitCode with correct code...');
        socket.emit('submitCode', { id: 'uuid-1', code: '145' });
    } else {
        console.log('join FAILED');
        process.exit(1);
    }
});

socket.on('alibiSuccess', (msg) => {
    console.log('Received alibiSuccess:', msg);
    if (msg === "ALIBI VERIFIED: You were at the library.") {
        console.log('submitCode SUCCESS');
        process.exit(0);
    } else {
        console.log('submitCode FAILED');
        process.exit(1);
    }
});

socket.on('alibiFail', (msg) => {
    console.log('Received alibiFail:', msg);
    console.log('submitCode FAILED');
    process.exit(1);
});

socket.on('connect_error', (err) => {
    console.error('Connection error:', err);
    process.exit(1);
});

// Timeout after 10 seconds
setTimeout(() => {
    console.error('Test timed out');
    process.exit(1);
}, 10000);

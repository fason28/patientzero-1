const db = require('./db');

async function test() {
    await db.init();

    console.log('Testing getPlayer...');
    const player1 = await db.getPlayer('uuid-1');
    console.log('Player 1:', player1);
    if (player1 && player1.name === 'Alex (You)' && player1.role === 'MAFIA' && player1.isAlive === true) {
        console.log('getPlayer SUCCESS');
    } else {
        console.log('getPlayer FAILED');
        process.exit(1);
    }

    console.log('Testing getConfig...');
    const code = await db.getConfig('libraryCode');
    console.log('Library Code:', code);
    if (code === '145') {
        console.log('getConfig SUCCESS');
    } else {
        console.log('getConfig FAILED');
        process.exit(1);
    }

    console.log('Testing updateAlibi...');
    await db.updateAlibi('uuid-1', true);
    const updatedPlayer1 = await db.getPlayer('uuid-1');
    console.log('Updated Player 1:', updatedPlayer1);
    if (updatedPlayer1.alibi === true) {
        console.log('updateAlibi SUCCESS');
    } else {
        console.log('updateAlibi FAILED');
        process.exit(1);
    }

    console.log('All tests passed!');
}

test().catch(err => {
    console.error('Test failed:', err);
    process.exit(1);
});

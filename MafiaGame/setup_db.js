const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');

async function setup() {
    const db = await open({
        filename: path.join(__dirname, 'database.db'),
        driver: sqlite3.Database
    });

    await db.exec(`
        CREATE TABLE IF NOT EXISTS players (
            id TEXT PRIMARY KEY,
            name TEXT,
            role TEXT,
            isAlive INTEGER DEFAULT 1,
            alibi INTEGER DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS config (
            key TEXT PRIMARY KEY,
            value TEXT
        );
    `);

    // Initial players
    const players = [
        { id: 'uuid-1', name: 'Alex (You)', role: 'MAFIA', isAlive: 1, alibi: 0 },
        { id: 'uuid-2', name: 'Sarah (You)', role: 'DOCTOR', isAlive: 1, alibi: 0 },
        { id: 'uuid-3', name: 'John (You)', role: 'CITIZEN', isAlive: 1, alibi: 0 }
    ];

    for (const player of players) {
        await db.run(
            'INSERT OR REPLACE INTO players (id, name, role, isAlive, alibi) VALUES (?, ?, ?, ?, ?)',
            [player.id, player.name, player.role, player.isAlive, player.alibi]
        );
    }

    // Initial config
    await db.run('INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)', ['libraryCode', '145']);

    console.log('Database setup complete.');
    await db.close();
}

setup().catch(err => {
    console.error('Database setup failed:', err);
});

const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');

let db;

async function init() {
    db = await open({
        filename: path.join(__dirname, 'database.db'),
        driver: sqlite3.Database
    });
}

async function getPlayer(id) {
    const player = await db.get('SELECT * FROM players WHERE id = ?', [id]);
    if (player) {
        // Convert INTEGER to BOOLEAN
        player.isAlive = !!player.isAlive;
        player.alibi = !!player.alibi;
    }
    return player;
}

async function updateAlibi(id, status) {
    await db.run('UPDATE players SET alibi = ? WHERE id = ?', [status ? 1 : 0, id]);
}

async function getConfig(key) {
    const row = await db.get('SELECT value FROM config WHERE key = ?', [key]);
    return row ? row.value : null;
}

module.exports = {
    init,
    getPlayer,
    updateAlibi,
    getConfig
};

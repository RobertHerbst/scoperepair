// Local Postgres for development/tests (no Docker needed): npm run db:local
// Connection: postgres://postgres:postgres@127.0.0.1:54329/scoperepair
import EmbeddedPostgres from 'embedded-postgres';
import fs from 'node:fs';

const dir = process.env.LOCALDB_DIR || '/tmp/scoperepair-pg';
const pg = new EmbeddedPostgres({ databaseDir: dir, user: 'postgres', password: 'postgres', port: 54329, persistent: true });
if (!fs.existsSync(dir)) await pg.initialise();
await pg.start();
try { await pg.createDatabase('scoperepair'); } catch { /* exists */ }
console.log('local postgres ready on 54329');
process.on('SIGINT', async () => { await pg.stop(); process.exit(0); });
process.on('SIGTERM', async () => { await pg.stop(); process.exit(0); });
setInterval(() => {}, 1 << 30);

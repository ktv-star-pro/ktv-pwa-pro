import mysql from 'mysql2/promise';

const dbUrl = process.env.DATABASE_URL;
console.log('Database URL:', dbUrl.replace(/:[^:]*@/, ':****@'));

const urlObj = new URL(dbUrl);

try {
  const connection = await mysql.createConnection({
    host: urlObj.hostname,
    user: urlObj.username,
    password: urlObj.password,
    database: urlObj.pathname.slice(1),
  });

  const [rows] = await connection.execute('SELECT COUNT(*) as count FROM songs');
  console.log('Songs in database:', rows[0].count);

  const [songs] = await connection.execute('SELECT * FROM songs LIMIT 3');
  console.log('Sample songs:', songs);

  await connection.end();
} catch (err) {
  console.error('Error:', err.message);
}

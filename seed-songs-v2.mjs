import mysql from 'mysql2/promise';

// Parse DATABASE_URL
const dbUrl = process.env.DATABASE_URL;
const urlObj = new URL(dbUrl);

const connection = await mysql.createConnection({
  host: urlObj.hostname,
  user: urlObj.username,
  password: urlObj.password,
  database: urlObj.pathname.slice(1),
});

const songs = [
  { title: "Blinding Lights", artist: "The Weeknd", youtubeId: "4NRXx6U8ABQ", language: "English", genre: "Pop" },
  { title: "Perfect", artist: "Ed Sheeran", youtubeId: "2Vv-BfVoq4g", language: "English", genre: "Pop" },
  { title: "Shape of You", artist: "Ed Sheeran", youtubeId: "JGwWNGJdvx8", language: "English", genre: "Pop" },
  { title: "Stay With Me", artist: "Sam Smith", youtubeId: "pB-5XG-DbAA", language: "English", genre: "Soul" },
  { title: "ကြယ်လေးတစ်ပွင့်", artist: "Myo Gyi", youtubeId: "2Vv-BfVoq4g", language: "Myanmar", genre: "Ballad" },
  { title: "ချစ်သူမရှိရင်", artist: "Sai Sai Kham Leng", youtubeId: "dQw4w9WgXcQ", language: "Myanmar", genre: "Pop" },
  { title: "နှလုံးသားထဲမှာ", artist: "Htun Eindra Bo", youtubeId: "kJQP7kiw5Fk", language: "Myanmar", genre: "Ballad" },
  { title: "မင်းကိုချစ်တယ်", artist: "Lay Phyu", youtubeId: "9bZkp7q19f0", language: "Myanmar", genre: "Rock" },
  { title: "ရင်ထဲကမင်း", artist: "Phyu Phyu Kyaw Thein", youtubeId: "JGwWNGJdvx8", language: "Myanmar", genre: "Pop" },
  { title: "သူ့ကိုသာချစ်တယ်", artist: "Zaw Win Htut", youtubeId: "RgKAFK5djSk", language: "Myanmar", genre: "Pop" },
];

try {
  for (const song of songs) {
    await connection.execute(
      'INSERT INTO songs (title, artist, youtubeId, language, genre) VALUES (?, ?, ?, ?, ?)',
      [song.title, song.artist, song.youtubeId, song.language, song.genre]
    );
  }
  console.log('✅ Seeded 10 songs');
} catch (err) {
  console.error('Error:', err.message);
}

await connection.end();

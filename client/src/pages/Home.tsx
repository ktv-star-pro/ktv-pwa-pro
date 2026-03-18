import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Music, Plus, Search } from "lucide-react";
import { Link } from "wouter";

const LANGUAGES = ["Myanmar", "English", "Thai", "Chinese", "Korean"];
const GENRES = ["Pop", "Rock", "Ballad", "R&B", "Hip-Hop", "Jazz", "Classical"];

export default function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [queue, setQueue] = useState<number[]>(() => {
    const saved = localStorage.getItem("ktv-queue");
    return saved ? JSON.parse(saved) : [];
  });

  const { data: allSongs = [] } = trpc.songs.list.useQuery();
  const { data: searchResults = [] } = trpc.songs.search.useQuery(
    { query: searchQuery },
    { enabled: searchQuery.length > 0 }
  );
  const { data: languageSongs = [] } = trpc.songs.byLanguage.useQuery(
    { language: selectedLanguage || "" },
    { enabled: !!selectedLanguage }
  );
  const { data: genreSongs = [] } = trpc.songs.byGenre.useQuery(
    { genre: selectedGenre || "" },
    { enabled: !!selectedGenre }
  );

  const displayedSongs = useMemo(() => {
    let songs = allSongs;
    if (searchQuery) songs = searchResults;
    if (selectedLanguage) songs = languageSongs;
    if (selectedGenre) songs = genreSongs;
    return songs;
  }, [allSongs, searchResults, languageSongs, genreSongs, searchQuery, selectedLanguage, selectedGenre]);

  const addToQueue = (songId: number) => {
    const newQueue = [...queue, songId];
    setQueue(newQueue);
    localStorage.setItem("ktv-queue", JSON.stringify(newQueue));
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border backdrop-blur-sm">
        <div className="container py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Music className="w-6 h-6 text-accent" />
              <h1 className="text-2xl font-bold">KTV Star</h1>
            </div>
            <span className="text-xs bg-accent text-accent-foreground px-2 py-1 rounded">LIVE</span>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search songs, artists..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSelectedLanguage(null);
                setSelectedGenre(null);
              }}
              className="pl-10 bg-input border-border"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="border-t border-border overflow-x-auto">
          <div className="container py-3 flex gap-2">
            <Button
              variant={!selectedLanguage && !selectedGenre && !searchQuery ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setSelectedLanguage(null);
                setSelectedGenre(null);
                setSearchQuery("");
              }}
            >
              All
            </Button>

            {LANGUAGES.map((lang) => (
              <Button
                key={lang}
                variant={selectedLanguage === lang ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setSelectedLanguage(selectedLanguage === lang ? null : lang);
                  setSelectedGenre(null);
                  setSearchQuery("");
                }}
              >
                {lang}
              </Button>
            ))}

            {GENRES.map((genre) => (
              <Button
                key={genre}
                variant={selectedGenre === genre ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setSelectedGenre(selectedGenre === genre ? null : genre);
                  setSelectedLanguage(null);
                  setSearchQuery("");
                }}
              >
                {genre}
              </Button>
            ))}
          </div>
        </div>
      </header>

      {/* Song List */}
      <main className="container py-6">
        <div className="grid gap-3">
          {displayedSongs.length === 0 ? (
            <div className="text-center py-12">
              <Music className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">No songs found</p>
            </div>
          ) : (
            displayedSongs.map((song) => (
              <div
                key={song.id}
                className="bg-card border border-border rounded-lg p-4 flex items-center justify-between hover:border-accent transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-foreground truncate">{song.title}</h3>
                  <p className="text-sm text-muted-foreground truncate">{song.artist}</p>
                  <div className="flex gap-2 mt-2">
                    <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded">
                      {song.language}
                    </span>
                    <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded">
                      {song.genre}
                    </span>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="default"
                  onClick={() => addToQueue(song.id)}
                  className="ml-4"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-border">
        <div className="container flex justify-around py-3">
          <Link href="/">
            <Button variant="ghost" className="w-full">
              <Music className="w-5 h-5" />
            </Button>
          </Link>
          <Link href="/player">
            <Button variant="ghost" className="w-full">
              <span>🎤</span>
            </Button>
          </Link>
          <Link href="/vip">
            <Button variant="ghost" className="w-full">
              <span>👑</span>
            </Button>
          </Link>
        </div>
      </nav>
    </div>
  );
}

import { useState, useEffect, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Music, Play, Pause, SkipBack, SkipForward, Shuffle, Trash2, Volume2 } from "lucide-react";
import { Link } from "wouter";

export default function Player() {
  const [queue, setQueue] = useState<number[]>(() => {
    const saved = localStorage.getItem("ktv-queue");
    return saved ? JSON.parse(saved) : [];
  });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(80);
  const playerRef = useRef<any>(null);
  const youtubeRef = useRef<any>(null);

  const { data: currentSong } = trpc.songs.byId.useQuery(
    { id: queue[currentIndex] || 0 },
    { enabled: queue.length > 0 }
  );

  // Load YouTube API
  useEffect(() => {
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.body.appendChild(tag);

    window.onYouTubeIframeAPIReady = () => {
      if (currentSong?.youtubeId) {
        playerRef.current = new window.YT.Player("youtube-player", {
          height: "360",
          width: "100%",
          videoId: currentSong.youtubeId,
          events: {
            onReady: onPlayerReady,
            onStateChange: onPlayerStateChange,
          },
        });
      }
    };

    return () => {
      document.body.removeChild(tag);
    };
  }, []);

  // Update player when song changes
  useEffect(() => {
    if (playerRef.current && currentSong?.youtubeId) {
      playerRef.current.loadVideoById(currentSong.youtubeId);
      if (isPlaying) {
        playerRef.current.playVideo();
      }
    }
  }, [currentSong?.youtubeId]);

  const onPlayerReady = (event: any) => {
    event.target.setVolume(volume);
  };

  const onPlayerStateChange = (event: any) => {
    if (event.data === window.YT.PlayerState.ENDED) {
      playNext();
    }
  };

  const playNext = () => {
    if (currentIndex < queue.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  const playPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    } else {
      setCurrentIndex(queue.length - 1);
    }
  };

  const togglePlay = () => {
    if (playerRef.current) {
      if (isPlaying) {
        playerRef.current.pauseVideo();
      } else {
        playerRef.current.playVideo();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const shuffle = () => {
    const shuffled = [...queue].sort(() => Math.random() - 0.5);
    setQueue(shuffled);
    localStorage.setItem("ktv-queue", JSON.stringify(shuffled));
  };

  const removeFromQueue = (index: number) => {
    const newQueue = queue.filter((_, i) => i !== index);
    setQueue(newQueue);
    localStorage.setItem("ktv-queue", JSON.stringify(newQueue));
    if (index === currentIndex && newQueue.length > 0) {
      setCurrentIndex(Math.min(currentIndex, newQueue.length - 1));
    }
  };

  const clearQueue = () => {
    setQueue([]);
    setCurrentIndex(0);
    localStorage.removeItem("ktv-queue");
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-24">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span>🎤</span>
            <h1 className="text-2xl font-bold">Player</h1>
          </div>
          <span className="text-xs bg-accent text-accent-foreground px-2 py-1 rounded">
            Queue: {queue.length}
          </span>
        </div>
      </header>

      <main className="container py-6">
        {queue.length === 0 ? (
          <div className="text-center py-12">
            <Music className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground mb-4">No songs in queue</p>
            <Link href="/">
              <Button>Browse Songs</Button>
            </Link>
          </div>
        ) : (
          <>
            {/* YouTube Player */}
            <div className="mb-6 rounded-lg overflow-hidden border border-border">
              <div id="youtube-player" className="w-full aspect-video bg-black" />
            </div>

            {/* Now Playing */}
            {currentSong && (
              <div className="bg-card border border-accent rounded-lg p-6 mb-6">
                <p className="text-sm text-muted-foreground mb-2">NOW PLAYING</p>
                <h2 className="text-2xl font-bold text-accent mb-2">{currentSong.title}</h2>
                <p className="text-lg text-muted-foreground mb-4">{currentSong.artist}</p>
                <div className="flex gap-2">
                  <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded">
                    {currentSong.language}
                  </span>
                  <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded">
                    {currentSong.genre}
                  </span>
                </div>
              </div>
            )}

            {/* Controls */}
            <div className="bg-card border border-border rounded-lg p-6 mb-6">
              <div className="flex items-center justify-center gap-4 mb-6">
                <Button
                  size="lg"
                  variant="outline"
                  onClick={playPrev}
                  className="rounded-full w-12 h-12 p-0"
                >
                  <SkipBack className="w-5 h-5" />
                </Button>
                <Button
                  size="lg"
                  onClick={togglePlay}
                  className="rounded-full w-16 h-16 p-0 bg-accent hover:bg-accent/90"
                >
                  {isPlaying ? (
                    <Pause className="w-6 h-6" />
                  ) : (
                    <Play className="w-6 h-6 ml-1" />
                  )}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={playNext}
                  className="rounded-full w-12 h-12 p-0"
                >
                  <SkipForward className="w-5 h-5" />
                </Button>
              </div>

              {/* Volume */}
              <div className="flex items-center gap-3 mb-6">
                <Volume2 className="w-4 h-4 text-muted-foreground" />
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={volume}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setVolume(val);
                    if (playerRef.current) {
                      playerRef.current.setVolume(val);
                    }
                  }}
                  className="flex-1 h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-accent"
                />
                <span className="text-sm text-muted-foreground w-8">{volume}%</span>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={shuffle}
                  className="flex-1"
                >
                  <Shuffle className="w-4 h-4 mr-2" />
                  Shuffle
                </Button>
                <Button
                  variant="destructive"
                  onClick={clearQueue}
                  className="flex-1"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear
                </Button>
              </div>
            </div>

            {/* Queue List */}
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="text-lg font-semibold mb-4">Queue ({queue.length})</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {queue.map((songId, index) => {
                  // We need to fetch each song - for now show placeholder
                  return (
                    <div
                      key={index}
                      className={`p-3 rounded border ${
                        index === currentIndex
                          ? "bg-accent/20 border-accent"
                          : "bg-muted border-border hover:border-accent"
                      } flex items-center justify-between`}
                    >
                      <span className="text-sm">
                        {index + 1}. Song #{songId}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeFromQueue(index)}
                      >
                        ✕
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}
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

// Extend window for YouTube API
declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

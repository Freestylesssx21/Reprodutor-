import React, { useState, useEffect, useRef } from 'react';

export default function MusicPlayer() {
  const audioRef = useRef(null);
  const canvasRef = useRef(null);
  const analyzerRef = useRef(null);
  const [playlist, setPlaylist] = useState([]);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [favorites, setFavorites] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const animationIdRef = useRef(null);

  // Carregar dados do localStorage
  useEffect(() => {
    const saved = localStorage.getItem('musicPlayer');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setPlaylist(data.playlist || []);
        setFavorites(data.favorites || []);
      } catch (e) {
        console.error('Erro ao carregar dados:', e);
      }
    }
  }, []);

  // Salvar dados no localStorage
  useEffect(() => {
    localStorage.setItem(
      'musicPlayer',
      JSON.stringify({ playlist, favorites })
    );
  }, [playlist, favorites]);

  // Inicializar Web Audio API
  useEffect(() => {
    if (!audioRef.current) return;

    const audioContext = new (window.AudioContext ||
      window.webkitAudioContext)();
    const analyzer = audioContext.createAnalyser();
    const source = audioContext.createMediaElementAudioSource(
      audioRef.current
    );
    source.connect(analyzer);
    analyzer.connect(audioContext.destination);
    analyzer.fftSize = 256;
    analyzerRef.current = analyzer;
  }, []);

  // Visualizador de áudio
  useEffect(() => {
    if (!canvasRef.current || !analyzerRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const analyzer = analyzerRef.current;
    const bufferLength = analyzer.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      analyzer.getByteFrequencyData(dataArray);

      ctx.fillStyle = 'rgba(20, 10, 40, 0.2)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const barWidth = (canvas.width / bufferLength) * 2.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height;

        // Gradiente roxo/rosa
        const hue = 280 + (i / bufferLength) * 40;
        ctx.fillStyle = `hsl(${hue}, 100%, ${50 + (dataArray[i] / 255) * 30}%)`;
        ctx.fillRect(x, canvas.height - barHeight, barWidth - 2, barHeight);

        x += barWidth;
      }

      animationIdRef.current = requestAnimationFrame(draw);
    };

    if (isPlaying) {
      draw();
    } else {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    }

    return () => {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
    };
  }, [isPlaying]);

  // Controlar áudio
  useEffect(() => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.play().catch((e) => {
        console.error('Erro ao reproduzir:', e);
        setIsPlaying(false);
      });
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrack]);

  // Atualizar progresso
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setProgress(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleEnded = () => {
    if (currentTrack < playlist.length - 1) {
      setCurrentTrack(currentTrack + 1);
    } else {
      setIsPlaying(false);
    }
  };

  // Upload de arquivo
  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach((file) => {
      const url = URL.createObjectURL(file);
      const name = file.name.replace(/\.[^/.]+$/, '');
      setPlaylist([...playlist, { id: Date.now() + Math.random(), name, url }]);
    });
  };

  // Alternar favorito
  const toggleFavorite = (id) => {
    if (favorites.includes(id)) {
      setFavorites(favorites.filter((f) => f !== id));
    } else {
      setFavorites([...favorites, id]);
    }
  };

  // Filtrar playlist
  const filteredPlaylist = playlist.filter((track) =>
    track.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const currentTrackData = playlist[currentTrack];

  return (
    <div style={styles.container}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Outfit:wght@400;500;600&display=swap');
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: 'Outfit', sans-serif;
          background: linear-gradient(135deg, #0a0515 0%, #1a0a2e 100%);
          color: #e0d5ff;
        }

        input[type='range'] {
          -webkit-appearance: none;
          width: 100%;
          height: 6px;
          border-radius: 3px;
          background: rgba(147, 51, 234, 0.3);
          outline: none;
          cursor: pointer;
        }

        input[type='range']::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: linear-gradient(135deg, #a78bfa 0%, #ec4899 100%);
          cursor: pointer;
          box-shadow: 0 0 10px rgba(236, 72, 153, 0.5);
        }

        input[type='range']::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: linear-gradient(135deg, #a78bfa 0%, #ec4899 100%);
          cursor: pointer;
          border: none;
          box-shadow: 0 0 10px rgba(236, 72, 153, 0.5);
        }

        input[type='file']::file-selector-button {
          background: linear-gradient(135deg, #9333ea 0%, #ec4899 100%);
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 6px;
          cursor: pointer;
          font-weight: 500;
          font-size: 13px;
        }

        input[type='text'] {
          background: rgba(147, 51, 234, 0.1);
          border: 1px solid rgba(236, 72, 153, 0.3);
          color: #e0d5ff;
          padding: 10px 12px;
          border-radius: 6px;
          font-size: 14px;
        }

        input[type='text']::placeholder {
          color: rgba(224, 213, 255, 0.5);
        }

        button {
          background: rgba(147, 51, 234, 0.2);
          border: 1px solid rgba(236, 72, 153, 0.4);
          color: #e0d5ff;
          padding: 8px 12px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 13px;
          transition: all 0.3s ease;
        }

        button:hover {
          background: rgba(147, 51, 234, 0.4);
          border-color: rgba(236, 72, 153, 0.6);
          transform: translateY(-1px);
        }

        button:active {
          transform: translateY(0);
        }
      `}</style>

      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
      />

      {/* Cabeçalho */}
      <div style={styles.header}>
        <h1 style={styles.title}>SoundScape</h1>
        <p style={styles.subtitle}>Seu reprodutor de música futurista</p>
      </div>

      {/* Visualizador */}
      <canvas
        ref={canvasRef}
        width={600}
        height={120}
        style={styles.canvas}
      />

      {/* Agora Tocando */}
      {currentTrackData && (
        <div style={styles.nowPlaying}>
          <div style={styles.trackInfo}>
            <p style={styles.trackName}>{currentTrackData.name}</p>
            <div style={styles.timeInfo}>
              <span>{Math.floor(progress / 60)}:{String(Math.floor(progress % 60)).padStart(2, '0')}</span>
              <span>{Math.floor(duration / 60)}:{String(Math.floor(duration % 60)).padStart(2, '0')}</span>
            </div>
          </div>
          <button
            onClick={() => toggleFavorite(currentTrackData.id)}
            style={{
              ...styles.favBtn,
              background: favorites.includes(currentTrackData.id)
                ? 'rgba(236, 72, 153, 0.3)'
                : 'rgba(147, 51, 234, 0.2)',
            }}
          >
            {favorites.includes(currentTrackData.id) ? '❤️' : '🤍'}
          </button>
        </div>
      )}

      {/* Barra de progresso */}
      <input
        type="range"
        min="0"
        max={duration || 0}
        value={progress}
        onChange={(e) => {
          if (audioRef.current) {
            audioRef.current.currentTime = parseFloat(e.target.value);
            setProgress(parseFloat(e.target.value));
          }
        }}
        style={styles.progressBar}
      />

      {/* Controles */}
      <div style={styles.controls}>
        <button
          onClick={() =>
            setCurrentTrack(
              currentTrack > 0 ? currentTrack - 1 : playlist.length - 1
            )
          }
          style={styles.controlBtn}
        >
          ⏮️
        </button>
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          style={{
            ...styles.controlBtn,
            ...styles.playBtn,
            background: isPlaying
              ? 'linear-gradient(135deg, #9333ea 0%, #ec4899 100%)'
              : 'rgba(147, 51, 234, 0.3)',
          }}
        >
          {isPlaying ? '⏸' : '▶️'}
        </button>
        <button
          onClick={() =>
            setCurrentTrack(
              currentTrack < playlist.length - 1 ? currentTrack + 1 : 0
            )
          }
          style={styles.controlBtn}
        >
          ⏭️
        </button>
      </div>

      {/* Volume */}
      <div style={styles.volumeControl}>
        <span>🔊</span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => {
            setVolume(parseFloat(e.target.value));
            if (audioRef.current) {
              audioRef.current.volume = parseFloat(e.target.value);
            }
          }}
          style={{ flex: 1 }}
        />
        <span>{Math.round(volume * 100)}%</span>
      </div>

      {/* Upload */}
      <div style={styles.uploadSection}>
        <label style={styles.uploadLabel}>
          📁 Adicionar músicas
          <input
            type="file"
            multiple
            accept="audio/*"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />
        </label>
      </div>

      {/* Pesquisa */}
      <input
        type="text"
        placeholder="🔍 Pesquisar na playlist..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        style={styles.searchInput}
      />

      {/* Playlist */}
      <div style={styles.playlistContainer}>
        <h2 style={styles.playlistTitle}>
          Playlist ({filteredPlaylist.length})
        </h2>
        <div style={styles.playlistList}>
          {filteredPlaylist.length === 0 ? (
            <p style={styles.emptyText}>
              Nenhuma música encontrada. Adicione arquivos acima! 🎵
            </p>
          ) : (
            filteredPlaylist.map((track, idx) => {
              const actualIdx = playlist.indexOf(track);
              const isActive = actualIdx === currentTrack;
              return (
                <div
                  key={track.id}
                  onClick={() => {
                    setCurrentTrack(actualIdx);
                    setIsPlaying(true);
                  }}
                  style={{
                    ...styles.playlistItem,
                    ...(isActive && styles.playlistItemActive),
                  }}
                >
                  <span style={styles.trackNumber}>
                    {isActive && isPlaying ? '♫' : idx + 1}
                  </span>
                  <span style={styles.itemName}>{track.name}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(track.id);
                    }}
                    style={{
                      ...styles.itemFavBtn,
                      background: favorites.includes(track.id)
                        ? 'rgba(236, 72, 153, 0.2)'
                        : 'transparent',
                      border: 'none',
                      padding: '4px 8px',
                      cursor: 'pointer',
                    }}
                  >
                    {favorites.includes(track.id) ? '❤️' : '🤍'}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setPlaylist(playlist.filter((_, i) => i !== actualIdx));
                      if (actualIdx < currentTrack) setCurrentTrack(currentTrack - 1);
                      if (actualIdx === currentTrack && isPlaying) setIsPlaying(false);
                    }}
                    style={{
                      ...styles.itemDeleteBtn,
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '4px 8px',
                    }}
                  >
                    ✕
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0a0515 0%, #1a0a2e 100%)',
    color: '#e0d5ff',
    padding: '40px 20px',
    fontFamily: "'Outfit', sans-serif",
    maxWidth: '700px',
    margin: '0 auto',
  },
  header: {
    textAlign: 'center',
    marginBottom: '40px',
  },
  title: {
    fontSize: '42px',
    fontWeight: '700',
    background: 'linear-gradient(135deg, #a78bfa 0%, #ec4899 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '8px',
    fontFamily: "'Space Grotesk', sans-serif",
  },
  subtitle: {
    fontSize: '14px',
    color: 'rgba(224, 213, 255, 0.7)',
  },
  canvas: {
    width: '100%',
    height: '120px',
    background: 'rgba(147, 51, 234, 0.05)',
    borderRadius: '12px',
    border: '1px solid rgba(236, 72, 153, 0.2)',
    marginBottom: '30px',
  },
  nowPlaying: {
    background: 'rgba(147, 51, 234, 0.1)',
    border: '1px solid rgba(236, 72, 153, 0.3)',
    borderRadius: '12px',
    padding: '20px',
    marginBottom: '20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  trackInfo: {
    flex: 1,
  },
  trackName: {
    fontSize: '16px',
    fontWeight: '600',
    marginBottom: '8px',
    color: '#e0d5ff',
  },
  timeInfo: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '12px',
    color: 'rgba(224, 213, 255, 0.6)',
  },
  favBtn: {
    fontSize: '18px',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  },
  progressBar: {
    width: '100%',
    marginBottom: '20px',
    cursor: 'pointer',
  },
  controls: {
    display: 'flex',
    gap: '16px',
    justifyContent: 'center',
    marginBottom: '30px',
  },
  controlBtn: {
    fontSize: '20px',
    width: '48px',
    height: '48px',
    border: 'none',
    borderRadius: '50%',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.3s ease',
  },
  playBtn: {
    transform: 'scale(1.2)',
  },
  volumeControl: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '30px',
    padding: '16px',
    background: 'rgba(147, 51, 234, 0.1)',
    borderRadius: '8px',
  },
  uploadSection: {
    marginBottom: '20px',
  },
  uploadLabel: {
    display: 'block',
    padding: '16px 20px',
    background: 'linear-gradient(135deg, #9333ea 0%, #ec4899 100%)',
    borderRadius: '8px',
    textAlign: 'center',
    cursor: 'pointer',
    fontWeight: '500',
    transition: 'transform 0.2s ease',
  },
  searchInput: {
    width: '100%',
    marginBottom: '20px',
  },
  playlistContainer: {
    marginTop: '40px',
  },
  playlistTitle: {
    fontSize: '18px',
    fontWeight: '600',
    marginBottom: '16px',
    color: '#e0d5ff',
    fontFamily: "'Space Grotesk', sans-serif",
  },
  playlistList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  playlistItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    background: 'rgba(147, 51, 234, 0.1)',
    border: '1px solid rgba(236, 72, 153, 0.2)',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  playlistItemActive: {
    background: 'rgba(147, 51, 234, 0.25)',
    borderColor: 'rgba(236, 72, 153, 0.5)',
  },
  trackNumber: {
    color: 'rgba(224, 213, 255, 0.6)',
    fontSize: '12px',
    minWidth: '20px',
  },
  itemName: {
    flex: 1,
    fontSize: '14px',
    color: '#e0d5ff',
  },
  itemFavBtn: {
    fontSize: '14px',
  },
  itemDeleteBtn: {
    fontSize: '14px',
    color: 'rgba(224, 213, 255, 0.5)',
  },
  emptyText: {
    textAlign: 'center',
    color: 'rgba(224, 213, 255, 0.5)',
    padding: '40px 20px',
    fontSize: '14px',
  },
};

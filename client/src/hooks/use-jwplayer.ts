import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    jwplayer: any;
  }
}

export interface PlayerStats {
  status: string;
  quality: string;
  buffer: string;
  speed: string;
}

export function useJWPlayer(videoUrl?: string) {
  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState<PlayerStats>({
    status: 'Ready',
    quality: 'Auto',
    buffer: '0%',
    speed: '1x'
  });

  const JW_PLAYER_KEY = '64HPbvSQorQcd52B8XFuhMtEoitbvY/EXJmMBfKcXZQU2Rnn';

  useEffect(() => {
    // Load JW Player script
    if (!window.jwplayer) {
      const script = document.createElement('script');
      script.src = 'https://cdn.jwplayer.com/players/KB5zFt7A-ALJ3XQCI.js';
      script.async = true;
      script.onload = () => {
        if (window.jwplayer) {
          window.jwplayer.key = JW_PLAYER_KEY;
        }
      };
      document.head.appendChild(script);
    } else {
      window.jwplayer.key = JW_PLAYER_KEY;
    }

    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.remove();
          playerRef.current = null;
        } catch (e) {
          console.warn('Error removing player:', e);
        }
      }
    };
  }, []);

  useEffect(() => {
    if (videoUrl && window.jwplayer) {
      if (!playerRef.current) {
        initializePlayer();
      } else {
        loadVideo(videoUrl);
      }
    }
  }, [videoUrl]);

  const initializePlayer = () => {
    if (!containerRef.current || !window.jwplayer) return;

    try {
      if (playerRef.current) {
        playerRef.current.remove();
      }

      const playerConfig = {
        playlist: videoUrl ? [{
          file: videoUrl,
          preload: 'auto'
        }] : [],
        width: '100%',
        height: '100%',
        aspectratio: '16:9',
        autostart: false,
        controls: true,
        displaytitle: false,
        displaydescription: false,
        preload: 'auto',
        primary: 'html5',
        hlshtml: true,
        androidhls: true,
        skin: {
          name: 'bekle',
          active: '#3B82F6',
          inactive: '#64748B',
          background: '#1E293B'
        }
      };

      playerRef.current = window.jwplayer(containerRef.current).setup(playerConfig);
      setupEventListeners();
    } catch (error) {
      console.error('Error initializing player:', error);
    }
  };

  const setupEventListeners = () => {
    if (!playerRef.current) return;

    playerRef.current.on('ready', () => {
      setStats(prev => ({ ...prev, status: 'Ready' }));
    });

    playerRef.current.on('play', () => {
      setStats(prev => ({ ...prev, status: 'Playing' }));
    });

    playerRef.current.on('pause', () => {
      setStats(prev => ({ ...prev, status: 'Paused' }));
    });

    playerRef.current.on('buffer', () => {
      setStats(prev => ({ ...prev, status: 'Buffering' }));
    });

    playerRef.current.on('bufferChange', (e: any) => {
      if (e.bufferPercent) {
        setStats(prev => ({ ...prev, buffer: Math.round(e.bufferPercent) + '%' }));
      }
    });

    playerRef.current.on('levels', (e: any) => {
      if (e.levels && e.levels.length > 0) {
        setStats(prev => ({ ...prev, quality: 'Auto (HD Available)' }));
      }
    });

    playerRef.current.on('playbackRateChanged', (e: any) => {
      setStats(prev => ({ ...prev, speed: e.playbackRate + 'x' }));
    });

    playerRef.current.on('error', (e: any) => {
      setStats(prev => ({ ...prev, status: 'Error' }));
      console.error('Player error:', e);
    });
  };

  const loadVideo = (url: string) => {
    if (!playerRef.current) return;

    setIsLoading(true);
    
    try {
      playerRef.current.load([{
        file: url,
        preload: 'auto'
      }]);
      
      setTimeout(() => {
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Error loading video:', error);
      setIsLoading(false);
    }
  };

  const play = () => {
    if (playerRef.current) {
      playerRef.current.play();
    }
  };

  const pause = () => {
    if (playerRef.current) {
      playerRef.current.pause();
    }
  };

  const getState = () => {
    if (playerRef.current) {
      return playerRef.current.getState();
    }
    return 'idle';
  };

  return {
    containerRef,
    stats,
    isLoading,
    loadVideo,
    play,
    pause,
    getState
  };
}

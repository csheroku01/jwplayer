import { useEffect, useRef, useState } from 'react';

export interface PlayerStats {
  status: string;
  quality: string;
  buffer: string;
  speed: string;
}

export function useJWPlayer(videoUrl?: string) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState<PlayerStats>({
    status: 'Ready',
    quality: 'Auto',
    buffer: '0%',
    speed: '1x'
  });

  useEffect(() => {
    if (!videoRef.current) return;

    const video = videoRef.current;

    const handleLoadStart = () => {
      setIsLoading(true);
      setStats(prev => ({ ...prev, status: 'Loading' }));
    };

    const handleLoadedData = () => {
      setIsLoading(false);
      setStats(prev => ({ ...prev, status: 'Ready', quality: video.videoHeight >= 720 ? 'HD' : 'SD' }));
    };

    const handlePlay = () => {
      setStats(prev => ({ ...prev, status: 'Playing' }));
    };

    const handlePause = () => {
      setStats(prev => ({ ...prev, status: 'Paused' }));
    };

    const handleWaiting = () => {
      setStats(prev => ({ ...prev, status: 'Buffering' }));
    };

    const handleProgress = () => {
      if (video.buffered.length > 0) {
        const bufferedEnd = video.buffered.end(video.buffered.length - 1);
        const duration = video.duration;
        if (duration > 0) {
          const bufferPercent = Math.round((bufferedEnd / duration) * 100);
          setStats(prev => ({ ...prev, buffer: bufferPercent + '%' }));
        }
      }
    };

    const handleRateChange = () => {
      setStats(prev => ({ ...prev, speed: video.playbackRate + 'x' }));
    };

    const handleError = () => {
      setStats(prev => ({ ...prev, status: 'Error' }));
      setIsLoading(false);
    };

    video.addEventListener('loadstart', handleLoadStart);
    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('progress', handleProgress);
    video.addEventListener('ratechange', handleRateChange);
    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('loadstart', handleLoadStart);
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('progress', handleProgress);
      video.removeEventListener('ratechange', handleRateChange);
      video.removeEventListener('error', handleError);
    };
  }, []);

  useEffect(() => {
    if (videoUrl && videoRef.current) {
      loadVideo(videoUrl);
    }
  }, [videoUrl]);

  const loadVideo = (url: string) => {
    if (!videoRef.current) return;
    setIsLoading(true);
    videoRef.current.src = url;
    videoRef.current.load();
  };

  const play = () => {
    if (videoRef.current) {
      videoRef.current.play();
    }
  };

  const pause = () => {
    if (videoRef.current) {
      videoRef.current.pause();
    }
  };

  const getState = () => {
    if (!videoRef.current) return 'idle';
    if (videoRef.current.paused) return 'paused';
    return 'playing';
  };

  return {
    containerRef: videoRef,
    stats,
    isLoading,
    loadVideo,
    play,
    pause,
    getState
  };
}

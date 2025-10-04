import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { UrlInput } from '@/components/url-input';
import { VideoPlayer } from '@/components/video-player';
import { VideoStats } from '@/components/video-stats';
import { VideoHistoryComponent } from '@/components/video-history';
import { Button } from '@/components/ui/button';
import { Play, Clock, Settings } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useJWPlayer } from '@/hooks/use-jwplayer';

export default function Home() {
  const [currentVideoUrl, setCurrentVideoUrl] = useState<string>('');
  const [showHistory, setShowHistory] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { stats } = useJWPlayer(currentVideoUrl);

  const addToHistoryMutation = useMutation({
    mutationFn: async (videoData: { videoUrl: string; title: string }) => {
      const response = await apiRequest('POST', '/api/video-history', videoData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/video-history'] });
    }
  });

  // Check for URL parameter on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const videoUrl = urlParams.get('url');
    
    if (videoUrl) {
      const decodedUrl = decodeURIComponent(videoUrl);
      setCurrentVideoUrl(decodedUrl);
      
      // Add to history
      const title = extractVideoTitle(decodedUrl);
      addToHistoryMutation.mutate({
        videoUrl: decodedUrl,
        title
      });
    }
  }, []);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && (e.target as HTMLElement)?.tagName !== 'INPUT') {
        e.preventDefault();
        // This will be handled by JW Player internally
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const extractVideoTitle = (url: string) => {
    const parts = url.split('/');
    const filename = parts[parts.length - 1];
    return decodeURIComponent(filename).replace(/\.[^/.]+$/, '');
  };

  const handleVideoLoad = (url: string) => {
    setCurrentVideoUrl(url);
    
    // Update URL parameter
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.set('url', encodeURIComponent(url));
    window.history.pushState({}, '', newUrl.toString());
    
    // Add to history
    const title = extractVideoTitle(url);
    addToHistoryMutation.mutate({
      videoUrl: url,
      title
    });
  };

  const handleVideoSelect = (url: string) => {
    setCurrentVideoUrl(url);
    setShowHistory(false);
    
    // Update URL parameter
    const newUrl = new URL(window.location.href);
    newUrl.searchParams.set('url', encodeURIComponent(url));
    window.history.pushState({}, '', newUrl.toString());
  };

  const toggleHistory = () => {
    setShowHistory(!showHistory);
  };

  const showSettings = () => {
    toast({
      title: "Settings",
      description: "Settings panel coming soon",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header Navigation */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Play className="w-8 h-8 text-primary" />
              <h1 className="text-xl font-bold text-foreground">
                JW Player <span className="text-primary">Ultra</span>
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleHistory}
                data-testid="button-toggle-history"
              >
                <Clock className="w-6 h-6" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={showSettings}
                data-testid="button-settings"
              >
                <Settings className="w-6 h-6" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        {/* URL Input Section */}
        <section className="mb-8">
          <UrlInput onVideoLoad={handleVideoLoad} />
        </section>

        {/* Video Player Section */}
        <section className="mb-8">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Player */}
            <div className="lg:col-span-2">
              <VideoPlayer videoUrl={currentVideoUrl} />
            </div>
            
            {/* Sidebar Info */}
            <div>
              <VideoStats stats={stats} />
            </div>
          </div>
        </section>

        {/* Video History Section */}
        <section>
          <VideoHistoryComponent 
            isVisible={showHistory} 
            onVideoSelect={handleVideoSelect}
          />
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-16 py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-sm text-muted-foreground">
              Powered by JW Player 8 • Optimized for Performance
            </div>
            <div className="flex items-center space-x-6 text-sm text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors">Documentation</a>
              <a href="#" className="hover:text-foreground transition-colors">Support</a>
              <a href="#" className="hover:text-foreground transition-colors">API</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

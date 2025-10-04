import { useJWPlayer } from '@/hooks/use-jwplayer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Copy, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface VideoPlayerProps {
  videoUrl?: string;
  onVideoLoad?: (url: string) => void;
}

export function VideoPlayer({ videoUrl, onVideoLoad }: VideoPlayerProps) {
  const { containerRef, stats, isLoading } = useJWPlayer(videoUrl);
  const { toast } = useToast();

  const extractVideoTitle = (url: string) => {
    const parts = url.split('/');
    const filename = parts[parts.length - 1];
    return decodeURIComponent(filename).replace(/\.[^/.]+$/, '');
  };

  const copyVideoUrl = async () => {
    if (!videoUrl) return;
    
    try {
      await navigator.clipboard.writeText(videoUrl);
      toast({
        title: "Copied",
        description: "Video URL copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Unable to copy URL",
        variant: "destructive",
      });
    }
  };

  const downloadVideo = () => {
    if (!videoUrl) return;
    
    const a = document.createElement('a');
    a.href = videoUrl;
    a.download = extractVideoTitle(videoUrl) + '.mp4';
    a.click();
    toast({
      title: "Download Started",
      description: "Video download initiated",
    });
  };

  return (
    <Card className="overflow-hidden shadow-xl">
      <div className="video-wrapper" data-testid="video-player">
        <video
          ref={containerRef}
          className="absolute top-0 left-0 w-full h-full bg-black"
          controls
          preload="auto"
          playsInline
          crossOrigin="anonymous"
        />
        {isLoading && (
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-10">
            <div className="text-center">
              <div className="spinner mx-auto mb-4" />
              <p className="text-foreground font-medium">Loading video...</p>
              <p className="text-muted-foreground text-sm mt-2">Optimizing playback</p>
            </div>
          </div>
        )}
      </div>
      
      {videoUrl && (
        <div className="p-4 border-t border-border">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="font-semibold text-foreground mb-1" data-testid="video-title">
                {extractVideoTitle(videoUrl)}
              </h3>
              <p className="text-sm text-muted-foreground font-mono truncate" data-testid="video-url">
                {videoUrl}
              </p>
            </div>
            <div className="flex items-center space-x-2 ml-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={copyVideoUrl}
                data-testid="button-copy-url"
                title="Copy URL"
              >
                <Copy className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={downloadVideo}
                data-testid="button-download"
                title="Download"
              >
                <Download className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

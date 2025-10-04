import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Play, Clipboard, X, Share2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface UrlInputProps {
  onVideoLoad: (url: string) => void;
}

export function UrlInput({ onVideoLoad }: UrlInputProps) {
  const [videoUrl, setVideoUrl] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const { toast } = useToast();

  const validateUrlMutation = useMutation({
    mutationFn: async (url: string) => {
      const response = await apiRequest('POST', '/api/validate-url', { url });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.valid) {
        onVideoLoad(videoUrl);
        toast({
          title: "Video Loaded",
          description: "Ready to play",
        });
      } else {
        toast({
          title: "Invalid URL",
          description: data.message || "Please enter a valid video URL",
          variant: "destructive",
        });
      }
      setIsValidating(false);
    },
    onError: () => {
      toast({
        title: "Validation Failed",
        description: "Unable to validate URL",
        variant: "destructive",
      });
      setIsValidating(false);
    }
  });

  const handleLoadVideo = () => {
    if (!videoUrl.trim()) {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid video URL",
        variant: "destructive",
      });
      return;
    }

    setIsValidating(true);
    validateUrlMutation.mutate(videoUrl.trim());
  };

  const pasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setVideoUrl(text);
      toast({
        title: "Pasted",
        description: "URL pasted from clipboard",
      });
    } catch (error) {
      toast({
        title: "Paste Failed",
        description: "Unable to access clipboard",
        variant: "destructive",
      });
    }
  };

  const clearInput = () => {
    setVideoUrl('');
  };

  const shareVideo = async () => {
    if (!videoUrl.trim()) {
      toast({
        title: "No Video",
        description: "Load a video first to share",
        variant: "destructive",
      });
      return;
    }

    const shareUrl = `${window.location.origin}${window.location.pathname}?url=${encodeURIComponent(videoUrl)}`;
    
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast({
        title: "Link Copied",
        description: "Shareable link copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Unable to copy link",
        variant: "destructive",
      });
    }
  };

  const loadExampleUrl = (url: string) => {
    setVideoUrl(url);
    setTimeout(() => handleLoadVideo(), 100);
  };

  return (
    <Card className="shadow-lg animate-slide-in">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold">Enter Video URL</CardTitle>
        <p className="text-muted-foreground text-sm">
          Paste any video URL to start streaming instantly with optimized playback
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Input
                type="text"
                placeholder="https://example.com/video.mp4"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                className="url-input font-mono"
                data-testid="input-video-url"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleLoadVideo();
                  }
                }}
              />
              {isValidating && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <div className="w-5 h-5 border-2 border-muted-foreground border-t-primary rounded-full animate-spin" />
                </div>
              )}
            </div>
            <Button 
              onClick={handleLoadVideo}
              disabled={isValidating}
              className="btn-primary"
              data-testid="button-play"
            >
              <Play className="w-5 h-5 mr-2" />
              Play
            </Button>
          </div>
          
          {/* Quick Actions */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={pasteFromClipboard}
              data-testid="button-paste"
            >
              <Clipboard className="w-4 h-4 mr-1" />
              Paste
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={clearInput}
              data-testid="button-clear"
            >
              <X className="w-4 h-4 mr-1" />
              Clear
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={shareVideo}
              data-testid="button-share"
            >
              <Share2 className="w-4 h-4 mr-1" />
              Share
            </Button>
          </div>
          
          {/* Example URLs */}
          <div className="pt-3 border-t border-border">
            <p className="text-xs text-muted-foreground mb-2">Try these examples:</p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => loadExampleUrl('https://01.csplayer2510.store/CineSubz.com%20-%20Transformer.3.2011.720p.mp4')}
                data-testid="button-example-1"
              >
                Sample Video 1
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => loadExampleUrl('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4')}
                data-testid="button-example-2"
              >
                Sample Video 2
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

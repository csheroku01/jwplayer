import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { VideoHistory } from '@shared/schema';
import { formatDistanceToNow } from 'date-fns';

interface VideoHistoryProps {
  isVisible: boolean;
  onVideoSelect: (url: string) => void;
}

export function VideoHistoryComponent({ isVisible, onVideoSelect }: VideoHistoryProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: history = [], isLoading } = useQuery<VideoHistory[]>({
    queryKey: ['/api/video-history'],
    enabled: isVisible,
  });

  const clearHistoryMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('DELETE', '/api/video-history');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/video-history'] });
      toast({
        title: "History Cleared",
        description: "All video history has been removed",
      });
    },
    onError: () => {
      toast({
        title: "Clear Failed",
        description: "Unable to clear history",
        variant: "destructive",
      });
    }
  });

  const handleVideoSelect = (url: string) => {
    onVideoSelect(url);
  };

  const handleClearHistory = () => {
    clearHistoryMutation.mutate();
  };

  if (!isVisible) return null;

  return (
    <Card className="animate-slide-in">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center">
            <Clock className="w-5 h-5 mr-2" />
            Recent Videos
          </CardTitle>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleClearHistory}
            disabled={clearHistoryMutation.isPending || history.length === 0}
            data-testid="button-clear-history"
          >
            <Trash2 className="w-4 h-4 mr-1" />
            Clear All
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="spinner" />
          </div>
        ) : history.length === 0 ? (
          <p className="text-center text-muted-foreground text-sm py-8" data-testid="text-empty-history">
            No videos in history
          </p>
        ) : (
          <div className="space-y-2">
            {history.map((item) => (
              <div
                key={item.id}
                className="history-item"
                onClick={() => handleVideoSelect(item.videoUrl)}
                data-testid={`history-item-${item.id}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-muted-foreground font-mono truncate">
                      {item.videoUrl}
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground ml-3">
                    {formatDistanceToNow(new Date(item.watchedAt), { addSuffix: true })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { BarChart3, Info, Lightbulb, CheckCircle } from 'lucide-react';
import { PlayerStats } from '@/hooks/use-jwplayer';

interface VideoStatsProps {
  stats: PlayerStats;
}

export function VideoStats({ stats }: VideoStatsProps) {
  const features = [
    'Adaptive bitrate streaming',
    'Fast preload optimization', 
    'Responsive player controls',
    'URL parameter support',
    'Ultra-fast loading'
  ];

  const quickTips = [
    'Use keyboard shortcuts: Space to play/pause',
    'Share videos with URL parameters',
    'Player adapts to your connection speed'
  ];

  return (
    <div className="space-y-6">
      {/* Playback Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-base">
            <BarChart3 className="w-5 h-5 mr-2 text-primary" />
            Playback Stats
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Status</span>
              <span className="text-sm font-medium" data-testid="text-player-status">
                {stats.status}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Quality</span>
              <span className="text-sm font-medium" data-testid="text-player-quality">
                {stats.quality}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Buffer</span>
              <span className="text-sm font-medium" data-testid="text-player-buffer">
                {stats.buffer}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Speed</span>
              <span className="text-sm font-medium" data-testid="text-player-speed">
                {stats.speed}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Features List */}
      <Card className="bg-gradient-to-br from-primary/5 to-accent/5">
        <CardHeader>
          <CardTitle className="text-base">Features</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {features.map((feature, index) => (
              <li key={index} className="flex items-start space-x-2 text-sm">
                <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <span className="text-muted-foreground">{feature}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Quick Tips */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center text-base">
            <Lightbulb className="w-5 h-5 mr-2 text-accent" />
            Quick Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm text-muted-foreground">
            {quickTips.map((tip, index) => (
              <p key={index}>• {tip}</p>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Optimization Info */}
      <Card className="p-4 bg-muted/30">
        <div className="flex items-start space-x-3">
          <div className="p-2 bg-primary/10 rounded">
            <Info className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <h4 className="font-medium text-foreground mb-1">Optimized Playback</h4>
            <p className="text-sm text-muted-foreground">
              Adaptive bitrate streaming enabled for smooth playback. Player auto-adjusts quality based on connection speed.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

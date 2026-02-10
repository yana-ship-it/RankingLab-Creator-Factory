import { useState, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Loader2, Download, Play, Pause, Volume2, Sparkles } from "lucide-react";
import { toast } from "sonner";

type VoiceOption = "ava" | "sonia" | "jenny";

export default function Home() {
  const [text, setText] = useState("");
  const [voice, setVoice] = useState<VoiceOption>("ava");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [srtUrl, setSrtUrl] = useState<string | null>(null);
  const [srtContent, setSrtContent] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [youtubeContent, setYoutubeContent] = useState<{
    titles: string[];
    description: string;
  } | null>(null);

  const audioRef = useRef<HTMLAudioElement>(null);

  const synthesizeMutation = trpc.tts.synthesize.useMutation({
    onSuccess: (data) => {
      setAudioUrl(data.audioUrl);
      setSrtUrl(data.srtUrl);
      setSrtContent(data.srtContent);
      toast.success("Audio generated successfully");
    },
    onError: (error) => {
      toast.error(`Failed to generate audio: ${error.message}`);
    },
  });

  const youtubeMutation = trpc.youtube.generate.useMutation({
    onSuccess: (data) => {
      setYoutubeContent(data);
      toast.success("YouTube content generated");
    },
    onError: (error) => {
      toast.error(`Failed to generate YouTube content: ${error.message}`);
    },
  });

  const handleGenerate = () => {
    if (!text.trim()) {
      toast.error("Please enter some text");
      return;
    }
    synthesizeMutation.mutate({ text, voice });
  };

  const handleGenerateYouTube = () => {
    if (!text.trim()) {
      toast.error("Please enter some text first");
      return;
    }
    youtubeMutation.mutate({ scriptText: text });
  };

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
  };

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container py-6">
          <h1 className="text-2xl font-semibold tracking-tight">
            RankingLab Female Creator Factory
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Transform your blog posts into professional audio with AI-powered YouTube optimization
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Input & Controls */}
          <div className="space-y-6">
            {/* Text Input */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Blog Content</label>
                <span className="text-xs text-muted-foreground">
                  {wordCount} words
                </span>
              </div>
              <Textarea
                placeholder="Paste your English blog post here (approximately 1000 words)..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-[300px] resize-none font-light text-[15px] leading-relaxed"
              />
            </div>

            {/* Voice Selection */}
            <div className="space-y-3">
              <label className="text-sm font-medium">Voice</label>
              <Select value={voice} onValueChange={(v) => setVoice(v as VoiceOption)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ava">Ava (US) — Natural and warm</SelectItem>
                  <SelectItem value="sonia">Sonia (UK) — Professional and clear</SelectItem>
                  <SelectItem value="jenny">Jenny (US) — Friendly and conversational</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              disabled={synthesizeMutation.isPending || !text.trim()}
              className="w-full h-12 text-base font-medium"
            >
              {synthesizeMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Audio...
                </>
              ) : (
                <>
                  <Volume2 className="mr-2 h-4 w-4" />
                  Generate Audio & Subtitles
                </>
              )}
            </Button>

            {/* Audio Player & Downloads */}
            {audioUrl && (
              <Card className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Generated Audio</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={togglePlayPause}
                    className="h-10 w-10"
                  >
                    {isPlaying ? (
                      <Pause className="h-5 w-5" />
                    ) : (
                      <Play className="h-5 w-5" />
                    )}
                  </Button>
                </div>

                <audio
                  ref={audioRef}
                  src={audioUrl}
                  onEnded={handleAudioEnded}
                  className="w-full"
                  controls
                />

                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    asChild
                    className="h-11"
                  >
                    <a href={audioUrl} download="audio.mp3">
                      <Download className="mr-2 h-4 w-4" />
                      Download MP3
                    </a>
                  </Button>
                  <Button
                    variant="outline"
                    asChild
                    className="h-11"
                  >
                    <a href={srtUrl || "#"} download="subtitles.srt">
                      <Download className="mr-2 h-4 w-4" />
                      Download SRT
                    </a>
                  </Button>
                </div>

                {/* SRT Preview */}
                {srtContent && (
                  <div className="space-y-2">
                    <span className="text-xs text-muted-foreground">Subtitle Preview</span>
                    <pre className="text-xs bg-muted p-3 rounded-md overflow-auto max-h-32 font-mono">
                      {srtContent.slice(0, 500)}
                      {srtContent.length > 500 && "..."}
                    </pre>
                  </div>
                )}
              </Card>
            )}
          </div>

          {/* Right Column - YouTube AI Assistant */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">YouTube AI Assistant</h2>
              <Button
                variant="outline"
                onClick={handleGenerateYouTube}
                disabled={youtubeMutation.isPending || !text.trim()}
                className="h-9"
              >
                {youtubeMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate Ideas
                  </>
                )}
              </Button>
            </div>

            {youtubeContent ? (
              <div className="space-y-6">
                {/* Viral Titles */}
                <Card className="p-6 space-y-4">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                    Viral Title Options
                  </h3>
                  <div className="space-y-3">
                    {youtubeContent.titles.map((title, index) => (
                      <div
                        key={index}
                        className="p-4 bg-muted rounded-lg hover:bg-accent transition-colors cursor-pointer group"
                        onClick={() => {
                          navigator.clipboard.writeText(title);
                          toast.success("Title copied to clipboard");
                        }}
                      >
                        <div className="flex items-start gap-3">
                          <span className="text-xs font-medium text-muted-foreground mt-0.5">
                            {index + 1}
                          </span>
                          <p className="text-[15px] font-medium leading-snug group-hover:text-foreground">
                            {title}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Click any title to copy
                  </p>
                </Card>

                {/* Video Description */}
                <Card className="p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                      Video Description
                    </h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        navigator.clipboard.writeText(youtubeContent.description);
                        toast.success("Description copied to clipboard");
                      }}
                      className="h-8 text-xs"
                    >
                      Copy
                    </Button>
                  </div>
                  <div className="bg-muted p-4 rounded-lg">
                    <pre className="text-sm whitespace-pre-wrap font-sans leading-relaxed">
                      {youtubeContent.description}
                    </pre>
                  </div>
                </Card>
              </div>
            ) : (
              <Card className="p-8 text-center">
                <div className="space-y-3">
                  <Sparkles className="h-10 w-10 mx-auto text-muted-foreground/50" />
                  <p className="text-muted-foreground text-sm">
                    Enter your blog content and click "Generate Ideas" to get AI-powered YouTube titles and descriptions
                  </p>
                </div>
              </Card>
            )}

            {/* Tips Section */}
            <Card className="p-6 bg-muted/50 border-dashed">
              <h3 className="text-sm font-semibold mb-3">Pro Tips</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Titles focus on depth, counter-intuitive angles, and minimalism</li>
                <li>• Description includes SEO keywords and timecode placeholders</li>
                <li>• SRT subtitles are precisely synced with audio timestamps</li>
              </ul>
            </Card>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-auto">
        <div className="container py-6">
          <p className="text-xs text-muted-foreground text-center">
            Powered by Edge-TTS & Gemini AI
          </p>
        </div>
      </footer>
    </div>
  );
}

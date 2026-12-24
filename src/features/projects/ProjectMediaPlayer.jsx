import React, { useEffect, useRef, useState } from 'react';
import {
  Captions, Check, Copy, ExternalLink, Maximize, Pause, PictureInPicture2,
  Play, SkipBack, SkipForward, Volume2, VolumeX,
} from 'lucide-react';

const isHttps = (value) => {
  try { return new URL(value).protocol === 'https:'; } catch { return false; }
};

const formatTime = (seconds) => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
};

export default function ProjectMediaPlayer({ project }) {
  const frameRef = useRef(null);
  const videoRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [playbackError, setPlaybackError] = useState('');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [captionsOn, setCaptionsOn] = useState(false);
  const [copied, setCopied] = useState(false);

  const videoIsAllowed = (() => {
    try {
      const parsed = new URL(project.videoUrl || '');
      return parsed.protocol === 'https:' && parsed.hostname === 'res.cloudinary.com';
    } catch { return false; }
  })();
  const media = [
    ...(videoIsAllowed ? [{ type: 'video', src: project.videoUrl, label: 'Project video' }] : []),
    ...(project.image ? [{ type: 'image', src: project.image, label: 'Cover image' }] : []),
    ...(Array.isArray(project.galleryImages) ? project.galleryImages.filter((item) => item && isHttps(item.url)).map((item, index) => ({ type: 'image', src: item.url, label: item.caption || `Screenshot ${index + 1}` })) : []),
  ];
  const selected = media[Math.min(activeIndex, Math.max(0, media.length - 1))];

  useEffect(() => {
    setActiveIndex(0);
    setIsPlaying(false);
    setIsLoading(false);
    setPlaybackError('');
    setCurrentTime(0);
    setDuration(0);
    setVolume(1);
    setMuted(false);
    setSpeed(1);
    setCaptionsOn(false);
  }, [project.id, project.videoUrl]);

  useEffect(() => {
    if (!videoRef.current) return;
    videoRef.current.volume = volume;
    videoRef.current.muted = muted;
    videoRef.current.playbackRate = speed;
  }, [selected?.src, volume, muted, speed]);

  useEffect(() => {
    if (!videoRef.current) return;
    const tracks = videoRef.current.textTracks;
    for (let index = 0; index < tracks.length; index += 1) {
      tracks[index].mode = captionsOn ? 'showing' : 'disabled';
    }
  }, [captionsOn, selected?.src]);

  if (!media.length) return null;

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      try { await video.play(); setPlaybackError(''); }
      catch { setPlaybackError('Playback was blocked. Press play again or open the video directly.'); }
    } else video.pause();
  };

  const seekBy = (seconds) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = Math.max(0, Math.min(duration || 0, videoRef.current.currentTime + seconds));
  };

  const updateVolume = (next) => {
    const value = Number(next);
    setVolume(value);
    setMuted(value === 0);
    if (videoRef.current) { videoRef.current.volume = value; videoRef.current.muted = value === 0; }
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    if (videoRef.current) videoRef.current.muted = next;
  };

  const setPlaybackSpeed = (value) => {
    const next = Number(value);
    setSpeed(next);
    if (videoRef.current) videoRef.current.playbackRate = next;
  };

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await frameRef.current?.requestFullscreen();
    } catch { /* Fullscreen is optional in embedded browsers. */ }
  };

  const togglePictureInPicture = async () => {
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else if (videoRef.current && document.pictureInPictureEnabled) await videoRef.current.requestPictureInPicture();
    } catch { /* Picture-in-picture is optional in embedded browsers. */ }
  };

  const handleShareCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch { setCopied(false); }
  };

  return (
    <section aria-label="Project media" className="overflow-hidden rounded-2xl border border-white/10 bg-[#080c13] shadow-2xl">
      <div ref={frameRef} className="relative bg-black">
        {selected?.type === 'video' && !playbackError ? (
          <>
            <video
              key={selected.src}
              ref={videoRef}
              src={selected.src}
              poster={project.image || undefined}
              playsInline
              preload="metadata"
              onLoadStart={() => setIsLoading(true)}
              onWaiting={() => setIsLoading(true)}
              onCanPlay={() => setIsLoading(false)}
              onPlaying={() => { setIsPlaying(true); setIsLoading(false); }}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              onLoadedMetadata={(event) => setDuration(event.currentTarget.duration || 0)}
              onDurationChange={(event) => setDuration(event.currentTarget.duration || 0)}
              onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime || 0)}
              onError={() => { setIsLoading(false); setIsPlaying(false); setPlaybackError('This video could not be loaded in the browser.'); }}
              onVolumeChange={(event) => { setVolume(event.currentTarget.volume); setMuted(event.currentTarget.muted); }}
              className="block aspect-video max-h-[72vh] w-full bg-black object-contain"
              aria-label={`${project.title} project video`}
              onClick={togglePlay}
            >
              {isHttps(project.videoCaptionsUrl) && <track kind="captions" src={project.videoCaptionsUrl} srcLang="en" label="English captions" />}
              Your browser does not support embedded video.
            </video>
            {isLoading && <div className="pointer-events-none absolute inset-0 grid place-items-center bg-black/25"><span className="h-10 w-10 animate-spin rounded-full border-2 border-white/25 border-t-[var(--accent-primary)]" aria-label="Loading video" /></div>}
            {!isPlaying && !isLoading && <button type="button" onClick={togglePlay} aria-label="Play project video" className="absolute inset-0 m-auto grid h-16 w-16 place-items-center rounded-full border border-white/25 bg-black/65 text-white shadow-xl backdrop-blur transition hover:scale-105 hover:bg-black/80"><Play size={25} fill="currentColor" /></button>}
          </>
        ) : selected?.type === 'video' ? (
          <div className="grid aspect-video place-items-center p-6 text-center">
            <div><p className="mb-3 text-sm text-slate-300">{playbackError}</p><a href={selected.src} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 text-sm font-semibold text-slate-100 hover:bg-white/10">Open video directly <ExternalLink size={15} /></a></div>
          </div>
        ) : (
          <img src={selected?.src} alt={selected?.label || project.title} loading="lazy" decoding="async" className="block aspect-video max-h-[72vh] w-full bg-black object-contain" onError={(event) => { event.currentTarget.alt = 'Project image could not be loaded'; }} />
        )}

        {selected?.type === 'video' && !playbackError && <div className="border-t border-white/10 bg-[#0b1019] px-3 py-2.5 sm:px-4">
          <input type="range" min="0" max={duration || 0} step="0.1" value={Math.min(currentTime, duration || 0)} onChange={(event) => { const next = Number(event.target.value); setCurrentTime(next); if (videoRef.current) videoRef.current.currentTime = next; }} aria-label="Video timeline" className="mb-2 block h-1.5 w-full cursor-pointer accent-[var(--accent-primary)]" />
          <div className="flex flex-col gap-2 text-slate-200 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
              <button type="button" onClick={togglePlay} className="player-control" aria-label={isPlaying ? 'Pause video' : 'Play video'}>{isPlaying ? <Pause size={17} /> : <Play size={17} fill="currentColor" />}</button>
              <button type="button" onClick={() => seekBy(-10)} className="player-control" aria-label="Back 10 seconds"><SkipBack size={17} /><span className="text-[9px]">10</span></button>
              <button type="button" onClick={() => seekBy(10)} className="player-control" aria-label="Forward 10 seconds"><SkipForward size={17} /><span className="text-[9px]">10</span></button>
              <span className="ml-1 min-w-[82px] font-mono text-[11px] tabular-nums text-slate-400">{formatTime(currentTime)} / {formatTime(duration)}</span>
            </div>
            <div className="flex items-center justify-between gap-1 sm:justify-end sm:gap-2">
              <div className="flex items-center gap-1">
                <button type="button" onClick={toggleMute} className="player-control" aria-label={muted ? 'Unmute video' : 'Mute video'}>{muted || volume === 0 ? <VolumeX size={17} /> : <Volume2 size={17} />}</button>
                <input type="range" min="0" max="1" step="0.05" value={muted ? 0 : volume} onChange={(event) => updateVolume(event.target.value)} aria-label="Video volume" className="hidden w-16 accent-[var(--accent-primary)] sm:block" />
              </div>
              <div className="flex items-center gap-1">
                {isHttps(project.videoCaptionsUrl) && <button type="button" onClick={() => setCaptionsOn((value) => !value)} className={`player-control ${captionsOn ? 'text-[var(--accent-primary)]' : ''}`} aria-label={captionsOn ? 'Turn captions off' : 'Turn captions on'} aria-pressed={captionsOn}><Captions size={18} /></button>}
                <label className="sr-only" htmlFor="project-playback-speed">Playback speed</label>
                <select id="project-playback-speed" value={speed} onChange={(event) => setPlaybackSpeed(event.target.value)} className="h-8 rounded-md border border-white/10 bg-[#111722] px-1.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]">
                  {[0.75, 1, 1.25, 1.5, 2].map((rate) => <option key={rate} value={rate}>{rate}×</option>)}
                </select>
                {typeof document !== 'undefined' && document.pictureInPictureEnabled && <button type="button" onClick={togglePictureInPicture} className="player-control hidden sm:inline-flex" aria-label="Picture in picture"><PictureInPicture2 size={17} /></button>}
                <button type="button" onClick={toggleFullscreen} className="player-control" aria-label="Toggle fullscreen"><Maximize size={17} /></button>
              </div>
            </div>
          </div>
          {playbackError && <p role="status" className="mt-2 text-xs text-amber-200">{playbackError}</p>}
        </div>}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-white/10 px-3 py-2.5 sm:px-4">
        <span className="truncate text-xs font-medium text-slate-400">{selected?.label}</span>
        <button type="button" onClick={handleShareCopy} className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs text-slate-400 transition hover:bg-white/5 hover:text-white" aria-live="polite">{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? 'Link copied' : 'Copy link'}</button>
      </div>

      {media.length > 1 && <div className="flex gap-2 overflow-x-auto border-t border-white/10 p-3" role="tablist" aria-label="Project media gallery">
        {media.map((item, index) => <button key={`${item.type}-${item.src}`} type="button" role="tab" aria-selected={index === activeIndex} onClick={() => { setActiveIndex(index); setPlaybackError(''); setIsPlaying(false); setCurrentTime(0); }} className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border text-xs transition sm:h-16 sm:w-24 ${index === activeIndex ? 'border-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)]' : 'border-white/10 opacity-70 hover:opacity-100'}`} aria-label={`Show ${item.label}`}>
          {item.type === 'video' ? <span className="grid h-full place-items-center bg-slate-900 text-slate-200"><Play size={16} fill="currentColor" /><span className="mt-0.5">Video</span></span> : <img src={item.src} alt="" loading="lazy" className="h-full w-full object-cover" />}
        </button>)}
      </div>}
    </section>
  );
}

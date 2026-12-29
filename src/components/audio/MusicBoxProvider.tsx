import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { getTrackById, musicBoxEngine, type MusicTrack } from '../../lib/musicBox';

export type SleepTimerMinutes = null | 5 | 15 | 30;

interface MusicBoxContextValue {
  currentTrackId: string | null;
  currentTrack: MusicTrack | undefined;
  isPlaying: boolean;
  volume: number;
  timerMinutes: SleepTimerMinutes;
  remainingSeconds: number | null;
  drawerOpen: boolean;
  playTrack: (trackId: string) => void;
  togglePlay: () => void;
  stop: (fadeSec?: number) => void;
  setVolume: (volume: number) => void;
  setTimer: (minutes: SleepTimerMinutes) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
}

const MusicBoxContext = createContext<MusicBoxContextValue>({
  currentTrackId: null,
  currentTrack: undefined,
  isPlaying: false,
  volume: 0.45,
  timerMinutes: null,
  remainingSeconds: null,
  drawerOpen: false,
  playTrack: () => {},
  togglePlay: () => {},
  stop: () => {},
  setVolume: () => {},
  setTimer: () => {},
  openDrawer: () => {},
  closeDrawer: () => {},
});

export function MusicBoxProvider({ children }: { children: ReactNode }) {
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.45);
  const [timerMinutes, setTimerMinutes] = useState<SleepTimerMinutes>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const stop = useCallback((fadeSec = 0.45) => {
    musicBoxEngine.stop(fadeSec);
    setIsPlaying(false);
    setCurrentTrackId(null);
    setTimerMinutes(null);
    setRemainingSeconds(null);
  }, []);

  const playTrack = useCallback(
    (trackId: string) => {
      if (trackId === currentTrackId && isPlaying) {
        musicBoxEngine.stop(0.25);
        setIsPlaying(false);
        return;
      }
      musicBoxEngine.playTrack(trackId, volume);
      setCurrentTrackId(trackId);
      setIsPlaying(true);
      if (timerMinutes !== null && remainingSeconds === null) {
        setRemainingSeconds(timerMinutes * 60);
      }
    },
    [currentTrackId, isPlaying, volume, timerMinutes, remainingSeconds]
  );

  const togglePlay = useCallback(() => {
    if (!currentTrackId) {
      musicBoxEngine.playTrack('brahms', volume);
      setCurrentTrackId('brahms');
      setIsPlaying(true);
      return;
    }
    if (isPlaying) {
      musicBoxEngine.stop(0.25);
      setIsPlaying(false);
    } else {
      musicBoxEngine.playTrack(currentTrackId, volume);
      setIsPlaying(true);
    }
  }, [currentTrackId, isPlaying, volume]);

  const setVolume = useCallback((nextVolume: number) => {
    const clamped = Math.max(0, Math.min(1, nextVolume));
    setVolumeState(clamped);
    musicBoxEngine.setVolume(clamped);
  }, []);

  const setTimer = useCallback((minutes: SleepTimerMinutes) => {
    setTimerMinutes(minutes);
    setRemainingSeconds(minutes === null ? null : minutes * 60);
  }, []);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  // Sleep timer countdown
  useEffect(() => {
    if (!isPlaying || remainingSeconds === null) return;
    if (remainingSeconds <= 0) {
      stop(2.2);
      return;
    }
    const id = window.setTimeout(() => {
      setRemainingSeconds((prev) => (prev === null ? null : Math.max(0, prev - 1)));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [isPlaying, remainingSeconds, stop]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      musicBoxEngine.stop(0.1);
    };
  }, []);

  const currentTrack = getTrackById(currentTrackId);

  return (
    <MusicBoxContext.Provider
      value={{
        currentTrackId,
        currentTrack,
        isPlaying,
        volume,
        timerMinutes,
        remainingSeconds,
        drawerOpen,
        playTrack,
        togglePlay,
        stop,
        setVolume,
        setTimer,
        openDrawer,
        closeDrawer,
      }}
    >
      {children}
    </MusicBoxContext.Provider>
  );
}

export function useMusicBox() {
  return useContext(MusicBoxContext);
}

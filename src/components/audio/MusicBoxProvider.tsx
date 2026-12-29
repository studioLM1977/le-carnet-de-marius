import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_WELCOME_TRACK_ID,
  getTrackById,
  musicBoxEngine,
  type MusicTrack,
} from '../../lib/musicBox';

export type SleepTimerMinutes = null | 5 | 15 | 30;

interface MusicBoxContextValue {
  currentTrackId: string | null;
  currentTrack: MusicTrack | undefined;
  isPlaying: boolean;
  awaitingWelcomeGesture: boolean;
  volume: number;
  timerMinutes: SleepTimerMinutes;
  remainingSeconds: number | null;
  drawerOpen: boolean;
  playTrack: (trackId: string) => void;
  togglePlay: () => void;
  stop: (fadeSec?: number) => void;
  dismissWelcome: () => void;
  pauseForVoice: () => void;
  setVolume: (volume: number) => void;
  setTimer: (minutes: SleepTimerMinutes) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
}

const DEFAULT_VOLUME = 0.72;

const MusicBoxContext = createContext<MusicBoxContextValue>({
  currentTrackId: null,
  currentTrack: undefined,
  isPlaying: false,
  awaitingWelcomeGesture: false,
  volume: DEFAULT_VOLUME,
  timerMinutes: null,
  remainingSeconds: null,
  drawerOpen: false,
  playTrack: () => {},
  togglePlay: () => {},
  stop: () => {},
  dismissWelcome: () => {},
  pauseForVoice: () => {},
  setVolume: () => {},
  setTimer: () => {},
  openDrawer: () => {},
  closeDrawer: () => {},
});

interface MusicBoxProviderProps {
  children: ReactNode;
  autoPlayOnVisit?: boolean;
  locked?: boolean;
}

export function MusicBoxProvider({
  children,
  autoPlayOnVisit = true,
  locked = false,
}: MusicBoxProviderProps) {
  const [currentTrackId, setCurrentTrackId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [awaitingWelcomeGesture, setAwaitingWelcomeGesture] = useState(false);
  const [volume, setVolumeState] = useState(DEFAULT_VOLUME);
  const [timerMinutes, setTimerMinutes] = useState<SleepTimerMinutes>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const welcomeHandledRef = useRef(false);
  const volumeRef = useRef(volume);

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  const dismissWelcome = useCallback(() => {
    welcomeHandledRef.current = true;
    setAwaitingWelcomeGesture(false);
  }, []);

  const pauseForVoice = useCallback(() => {
    welcomeHandledRef.current = true;
    setAwaitingWelcomeGesture(false);
    if (musicBoxEngine.isPlaying()) {
      musicBoxEngine.stop(0.2);
      setIsPlaying(false);
    }
  }, []);

  const stop = useCallback((fadeSec = 0.35) => {
    welcomeHandledRef.current = true;
    setAwaitingWelcomeGesture(false);
    musicBoxEngine.stop(fadeSec);
    setIsPlaying(false);
    setCurrentTrackId(null);
    setTimerMinutes(null);
    setRemainingSeconds(null);
  }, []);

  const playTrack = useCallback(
    (trackId: string) => {
      welcomeHandledRef.current = true;
      setAwaitingWelcomeGesture(false);
      if (trackId === currentTrackId && isPlaying) {
        musicBoxEngine.stop(0.25);
        setIsPlaying(false);
        return;
      }
      musicBoxEngine.playTrack(trackId, volume, 0.55).then((started) => {
        if (started) {
          setCurrentTrackId(trackId);
          setIsPlaying(true);
          if (timerMinutes !== null && remainingSeconds === null) {
            setRemainingSeconds(timerMinutes * 60);
          }
        }
      });
    },
    [currentTrackId, isPlaying, volume, timerMinutes, remainingSeconds]
  );

  const togglePlay = useCallback(() => {
    welcomeHandledRef.current = true;
    setAwaitingWelcomeGesture(false);
    if (!currentTrackId) {
      musicBoxEngine
        .playTrack(DEFAULT_WELCOME_TRACK_ID, volume, 0.65)
        .then((started) => {
          if (started) {
            setCurrentTrackId(DEFAULT_WELCOME_TRACK_ID);
            setIsPlaying(true);
          }
        });
      return;
    }
    if (isPlaying) {
      musicBoxEngine.stop(0.25);
      setIsPlaying(false);
    } else {
      musicBoxEngine.playTrack(currentTrackId, volume, 0.5).then((started) => {
        if (started) {
          setIsPlaying(true);
        }
      });
    }
  }, [currentTrackId, isPlaying, volume]);

  const setVolume = useCallback((nextVolume: number) => {
    const clamped = Math.max(0.05, Math.min(1, nextVolume));
    setVolumeState(clamped);
    musicBoxEngine.setVolume(clamped);
  }, []);

  const setTimer = useCallback((minutes: SleepTimerMinutes) => {
    setTimerMinutes(minutes);
    setRemainingSeconds(minutes === null ? null : minutes * 60);
  }, []);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  // Gentle welcome lullaby on visit (iOS-safe click / touchend / keydown unlock)
  useEffect(() => {
    if (!autoPlayOnVisit) {
      setAwaitingWelcomeGesture(false);
      return;
    }
    if (locked || welcomeHandledRef.current) {
      return;
    }

    let cancelled = false;
    let cleanupListeners: (() => void) | null = null;

    const armGestureUnlock = () => {
      if (cancelled || welcomeHandledRef.current) return;
      setAwaitingWelcomeGesture(true);

      const onFirstGesture = (ev: Event) => {
        if (welcomeHandledRef.current || cancelled) {
          cleanup();
          return;
        }
        const target = ev.target instanceof Element ? ev.target : null;
        if (
          target?.closest('[data-dismiss-welcome-music]') ||
          target?.closest('[data-voice-audio]') ||
          target?.closest('[data-play-welcome-music]')
        ) {
          return;
        }

        // Must be called synchronously inside click/touchend/keydown stack for iOS Safari
        musicBoxEngine
          .playTrack(DEFAULT_WELCOME_TRACK_ID, volumeRef.current, 1.4)
          .then((started) => {
            if (cancelled || welcomeHandledRef.current) return;
            if (started) {
              cleanup();
              welcomeHandledRef.current = true;
              setAwaitingWelcomeGesture(false);
              setCurrentTrackId(DEFAULT_WELCOME_TRACK_ID);
              setIsPlaying(true);
            }
          });
      };

      const cleanup = () => {
        window.removeEventListener('click', onFirstGesture, true);
        window.removeEventListener('touchend', onFirstGesture, true);
        window.removeEventListener('keydown', onFirstGesture, true);
      };

      window.addEventListener('click', onFirstGesture, true);
      window.addEventListener('touchend', onFirstGesture, true);
      window.addEventListener('keydown', onFirstGesture, true);
      cleanupListeners = cleanup;
    };

    musicBoxEngine
      .tryStartWelcome(DEFAULT_WELCOME_TRACK_ID, volumeRef.current, 1.6)
      .then((result) => {
        if (cancelled || welcomeHandledRef.current) return;
        if (result === 'playing') {
          welcomeHandledRef.current = true;
          setAwaitingWelcomeGesture(false);
          setCurrentTrackId(DEFAULT_WELCOME_TRACK_ID);
          setIsPlaying(true);
        } else if (result === 'needs-gesture') {
          armGestureUnlock();
        } else {
          setAwaitingWelcomeGesture(false);
        }
      });

    return () => {
      cancelled = true;
      if (cleanupListeners) cleanupListeners();
    };
  }, [autoPlayOnVisit, locked]);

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
      musicBoxEngine.stop(0.05);
    };
  }, []);

  const currentTrack = getTrackById(currentTrackId);

  return (
    <MusicBoxContext.Provider
      value={{
        currentTrackId,
        currentTrack,
        isPlaying,
        awaitingWelcomeGesture,
        volume,
        timerMinutes,
        remainingSeconds,
        drawerOpen,
        playTrack,
        togglePlay,
        stop,
        dismissWelcome,
        pauseForVoice,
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

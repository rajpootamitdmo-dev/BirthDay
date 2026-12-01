import { useCallback, useEffect, useRef, useState } from 'react';

type ChapterMeta = { title: string; icon: string };

const CHAPTERS: ChapterMeta[] = [
  { title: 'Ch 1: The Question', icon: '✨' },
  { title: 'Ch 2: Secret Passcode', icon: '🔒' },
  { title: 'Ch 3: Memories Collage', icon: '📸' },
  { title: "Ch 4: Kitty's Delivery", icon: '💌' },
  { title: 'Ch 5: Candle & Wish', icon: '🎂' },
  { title: 'Ch 6: Pictures Gallery', icon: '📸' },
  { title: 'Ch 7: Future Dreams', icon: '🚀' },
];

const CORRECT_CODE = '1432';
const ALT_CODE = '1024';
const SONG_EMBED_URL = 'https://www.youtube-nocookie.com/embed/Grr0FlC8SQA?rel=0';
const photoUrl = (fileName: string) => `${import.meta.env.BASE_URL}images/${fileName}`;

const COUPONS = [
  { id: 'couponCard1', title: 'One Big Warm Bear Hug', emoji: '🧸' },
  { id: 'couponCard2', title: 'Favorite Homemade Dinner', emoji: '🍝' },
  { id: 'couponCard3', title: 'Late Night Drive & Ice Cream', emoji: '🍦' },
  { id: 'couponCard4', title: 'Unlimited Kisses All Day Pass', emoji: '💋' },
];

const IMG = {
  24: photoUrl('photo-15.jpg'),
  23: photoUrl('photo-01.jpg'),
  22: photoUrl('photo-03.jpg'),
  21: photoUrl('photo-06.jpg'),
  20: photoUrl('photo-04.jpg'),
  polaroid1: photoUrl('photo-10.jpg'),
};

export default function App() {
  const [currentChapter, setCurrentChapter] = useState(1);
  const totalChapters = 7;

  // Chapter 2: passcode
  const [enteredCode, setEnteredCode] = useState('');
  const [passcodeMsg, setPasscodeMsg] = useState('Enter 4 digits to unlock memories');
  const [passcodeOk, setPasscodeOk] = useState(false);

  // Chapter 4: envelope
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [letterVisible, setLetterVisible] = useState(false);

  // Chapter 5: candle + coupons
  const [candleBlown, setCandleBlown] = useState(false);
  const [redeemed, setRedeemed] = useState<Record<string, boolean>>({});

  // Chapter 6: gallery polaroid swaps
  const [polaroidSrc, setPolaroidSrc] = useState<Record<string, string>>({
    galleryPolaroid1: photoUrl('photo-10.jpg'),
    galleryPolaroid2: photoUrl('photo-11.jpg'),
    galleryPolaroid3: photoUrl('photo-05.jpg'),
  });

  // Chapter 7: goals
  const [goals, setGoals] = useState<Record<string, boolean>>({
    goal1: true,
    goal2: true,
    goal3: true,
  });

  // Lightbox
  const [lightbox, setLightbox] = useState<{
    src: string;
    title: string;
    note: string;
  } | null>(null);

  // Song player
  const [songPlayerOpen, setSongPlayerOpen] = useState(false);

  const audioRef = useRef<AudioContext | null>(null);
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);
  const noBtnTransform = useRef('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const swapTargetRef = useRef<string | null>(null);

  // ---------- Background Music ----------
  useEffect(() => {
    const bgAudio = new Audio(`${import.meta.env.BASE_URL}audio/love.mp3`);
    bgAudio.loop = true;
    bgAudio.volume = 0.55;
    bgMusicRef.current = bgAudio;

    const removeGestureListeners = () => {
      window.removeEventListener('pointerdown', tryPlay);
      window.removeEventListener('touchstart', tryPlay);
      window.removeEventListener('click', tryPlay);
      window.removeEventListener('keydown', tryPlay);
    };

    const tryPlay = () => {
      bgAudio
        .play()
        .then(() => {
          removeGestureListeners();
        })
        .catch(() => {
          // Wait for next user interaction if autoplay is blocked
        });
    };

    tryPlay();
    window.addEventListener('pointerdown', tryPlay, { passive: true });
    window.addEventListener('touchstart', tryPlay, { passive: true });
    window.addEventListener('click', tryPlay, { passive: true });
    window.addEventListener('keydown', tryPlay);

    return () => {
      removeGestureListeners();
      bgAudio.pause();
      bgAudio.src = '';
      bgMusicRef.current = null;
    };
  }, []);

  // ---------- Audio ----------
  const playNote = useCallback((freq: number, duration = 0.5) => {
    try {
      if (!audioRef.current) {
        audioRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      }
      const ctx = audioRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      // ignore
    }
  }, []);

  // ---------- FX ----------
  const spawnHearts = useCallback((x: number, y: number) => {
    for (let i = 0; i < 8; i++) {
      const heart = document.createElement('div');
      heart.textContent = ['💖', '🌸', '✨', '💕', '💋', '🍒'][Math.floor(Math.random() * 6)];
      heart.className = 'fx-particle';
      heart.style.left = `${x || window.innerWidth / 2}px`;
      heart.style.top = `${y || window.innerHeight / 2}px`;
      heart.style.fontSize = `${Math.random() * 20 + 14}px`;
      heart.style.transition = 'all 0.9s cubic-bezier(0.2, 0.9, 0.3, 1)';
      document.body.appendChild(heart);
      const destX = (Math.random() - 0.5) * 200;
      const destY = -Math.random() * 180 - 40;
      requestAnimationFrame(() => {
        heart.style.transform = `translate(${destX}px, ${destY}px) scale(1.5) rotate(${Math.random() * 60 - 30}deg)`;
        heart.style.opacity = '0';
      });
      setTimeout(() => heart.remove(), 1000);
    }
  }, []);

  const triggerConfetti = useCallback(() => {
    const colors = ['#f472b6', '#ec4899', '#fbcfe8', '#fef08a', '#c084fc', '#ffffff', '#fb7185'];
    for (let i = 0; i < 40; i++) {
      const confetti = document.createElement('div');
      confetti.className = 'fx-particle';
      confetti.style.width = `${Math.random() * 8 + 5}px`;
      confetti.style.height = `${Math.random() * 8 + 5}px`;
      confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.borderRadius = Math.random() > 0.4 ? '50%' : '2px';
      confetti.style.left = `${Math.random() * 100}vw`;
      confetti.style.top = '-10px';
      confetti.style.transition = `transform ${Math.random() * 2 + 1.2}s ease-in, opacity 1.8s ease-out`;
      document.body.appendChild(confetti);
      requestAnimationFrame(() => {
        const rot = Math.random() * 720;
        const drop = window.innerHeight + 50;
        const sway = (Math.random() - 0.5) * 120;
        confetti.style.transform = `translate(${sway}px, ${drop}px) rotate(${rot}deg)`;
        confetti.style.opacity = '0';
      });
      setTimeout(() => confetti.remove(), 2600);
    }
  }, []);

  // ---------- Navigation ----------
  const goToChapter = useCallback(
    (chapter: number) => {
      const clamped = Math.max(1, Math.min(totalChapters, chapter));
      setCurrentChapter(clamped);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const nextPage = useCallback(() => goToChapter(currentChapter + 1), [currentChapter, goToChapter]);
  const prevPage = useCallback(() => goToChapter(currentChapter - 1), [currentChapter, goToChapter]);

  // ---------- Touch swipe ----------
  useEffect(() => {
    let startX = 0;
    let startY = 0;
    let distX = 0;
    let distY = 0;
    let active = true;

    const onTouchStart = (e: TouchEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('.filmstrip-container') || target.closest('#fullscreenLetterOverlay') || target.closest('#photoLightboxModal')) {
        active = false;
        return;
      }
      active = true;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      distX = 0;
      distY = 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!e.touches.length) return;
      distX = e.touches[0].clientX - startX;
      distY = e.touches[0].clientY - startY;
    };
    const onTouchEnd = () => {
      if (!active) return;
      if (Math.abs(distX) >= 45 && Math.abs(distY) <= 100) {
        if (distX < 0) nextPage();
        else prevPage();
      }
    };

    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchmove', onTouchMove, { passive: true });
    document.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', onTouchEnd);
    };
  }, [nextPage, prevPage]);

  // ---------- Chapter 2 logic ----------
  const pressKey = (val: string) => {
    if (enteredCode.length >= 4) return;
    playNote(440.0 + enteredCode.length * 60, 0.15);
    const next = enteredCode + val;
    setEnteredCode(next);
    if (next.length === 4) {
      if (next === CORRECT_CODE || next === ALT_CODE) {
        playNote(880.0, 0.6);
        setPasscodeMsg('Unlocked with Love! Opening memories...');
        setPasscodeOk(true);
        triggerConfetti();
        setTimeout(() => {
          setEnteredCode('');
          setPasscodeMsg('Enter 4 digits to unlock memories');
          setPasscodeOk(false);
          goToChapter(3);
        }, 700);
      } else {
        setPasscodeMsg('Oops! Try 1432 (I Love You Too) 🌸');
        setTimeout(() => setEnteredCode(''), 750);
      }
    }
  };

  const autoHint = () => {
    setEnteredCode(CORRECT_CODE);
    playNote(880.0, 0.6);
    setPasscodeMsg('Unlocked with Love! Opening memories...');
    setPasscodeOk(true);
    triggerConfetti();
    setTimeout(() => {
      setEnteredCode('');
      setPasscodeMsg('Enter 4 digits to unlock memories');
      setPasscodeOk(false);
      goToChapter(3);
    }, 700);
  };

  // ---------- Chapter 4 logic ----------
  const openEnvelopeModal = () => {
    playNote(783.99, 0.4);
    setEnvelopeOpen(true);
    setTimeout(() => {
      triggerConfetti();
      setLetterVisible(true);
    }, 550);
  };

  const closeEnvelopeModal = () => {
    setLetterVisible(false);
    setTimeout(() => setEnvelopeOpen(false), 450);
  };

  // ---------- Chapter 5 logic ----------
  const blowOutCandle = () => {
    if (candleBlown) {
      setCandleBlown(false);
      return;
    }
    setCandleBlown(true);
    playNote(1046.5, 0.7);
    triggerConfetti();
    spawnHearts(window.innerWidth / 2, window.innerHeight / 2);
  };

  const toggleCoupon = (id: string) => {
    playNote(523.25, 0.3);
    setRedeemed((prev) => {
      const wasRedeemed = prev[id];
      if (!wasRedeemed) {
        triggerConfetti();
        const el = document.getElementById(id);
        if (el) spawnHearts(el.getBoundingClientRect().left + 40, el.getBoundingClientRect().top);
      }
      return { ...prev, [id]: !wasRedeemed };
    });
  };

  // ---------- Chapter 6 logic ----------
  const openPhotoPreview = (src: string, title: string, note: string) => {
    setLightbox({ src, title, note });
    playNote(659.25, 0.3);
    spawnHearts(window.innerWidth / 2, window.innerHeight / 2);
  };

  const closePhotoPreview = () => setLightbox(null);

  const reactEmoji = (emoji: string) => {
    void emoji;
    playNote(880, 0.25);
    spawnHearts(window.innerWidth / 2, window.innerHeight / 2);
    triggerConfetti();
  };

  const promptSwapPhoto = (targetId: string) => {
    swapTargetRef.current = targetId;
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const target = swapTargetRef.current;
    if (file && target) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
          setPolaroidSrc((prev) => ({ ...prev, [target]: result }));
          playNote(880, 0.3);
          triggerConfetti();
        }
      };
      reader.readAsDataURL(file);
    }
    swapTargetRef.current = null;
    e.target.value = '';
  };

  // ---------- Chapter 7 logic ----------
  const toggleGoal = (id: string) => {
    playNote(700, 0.2);
    setGoals((prev) => {
      const nowChecked = !prev[id];
      if (nowChecked) {
        triggerConfetti();
        const el = document.getElementById(id);
        if (el) spawnHearts(el.getBoundingClientRect().left, el.getBoundingClientRect().top);
      }
      return { ...prev, [id]: nowChecked };
    });
  };

  const celebrateBurst = () => {
    triggerConfetti();
    spawnHearts(window.innerWidth / 2, window.innerHeight / 2);
  };

  // ---------- Chapter 1 NO button ----------
  const moveNoButton = (e?: React.MouseEvent | React.TouchEvent) => {
    e?.preventDefault();
    const randX = (Math.random() - 0.5) * 160;
    const randY = (Math.random() - 0.5) * 80;
    noBtnTransform.current = `translate(${randX}px, ${randY}px)`;
    setNoKey((k) => k + 1);
  };
  const [noKey, setNoKey] = useState(0);

  const sliderOffset = (currentChapter - 1) * -14.2857;
  const meta = CHAPTERS[currentChapter - 1];

  return (
    <div className="min-h-screen text-stone-700 flex flex-col items-center justify-between pb-4 relative overflow-x-hidden font-cute">
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />

      {/* Ambient decor */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-2 -left-2 text-3xl opacity-80 filter drop-shadow">🌸</div>
        <div className="absolute top-1/4 -right-1 text-3xl opacity-75 filter drop-shadow">💋</div>
        <div className="absolute bottom-20 -left-2 text-3xl opacity-85">🎀</div>
        <div className="absolute bottom-8 right-2 text-3xl opacity-85">🌸</div>
        <div className="absolute top-14 right-5 text-xl opacity-60">✨</div>
        <div className="absolute bottom-1/3 left-3 text-xl opacity-50">💖</div>
        <div className="absolute top-1/2 -left-3 text-2xl opacity-40">🍓</div>
        <div className="absolute top-3/4 right-3 text-2xl opacity-50">🍒</div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 w-full max-w-md px-3 pt-2.5 pb-1.5 bg-[#ffdce6]/95 backdrop-blur-md">
        <div className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-hand font-bold bg-white/85 rounded-full shadow-md border border-pink-200">
          <div className="flex items-center space-x-1.5 overflow-hidden text-pink-700">
            <span className="text-base">{meta.icon}</span>
            <span className="tracking-wider uppercase truncate max-w-[150px] sm:max-w-[190px]">{meta.title}</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <div className="flex space-x-1">
              {CHAPTERS.map((_, idx) => {
                const n = idx + 1;
                const isActive = n === currentChapter;
                const isPast = n < currentChapter;
                return (
                  <button
                    key={n}
                    aria-label={`Go to Chapter ${n}`}
                    onClick={() => goToChapter(n)}
                    className={`rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'w-4 h-2.5 bg-pink-600 shadow-sm'
                        : isPast
                        ? 'w-2.5 h-2.5 bg-pink-400'
                        : 'w-2.5 h-2.5 bg-pink-200'
                    }`}
                  />
                );
              })}
            </div>
            <button
              className={`flex items-center justify-center w-7 h-7 rounded-full border border-pink-300 text-pink-700 text-xs shadow-sm active:scale-90 transition-transform ${
                songPlayerOpen ? 'bg-pink-300' : 'bg-pink-100 hover:bg-pink-200'
              }`}
              onClick={() => setSongPlayerOpen((open) => !open)}
              aria-label={songPlayerOpen ? 'Close song player' : 'Open Kalank Title Track player'}
              aria-expanded={songPlayerOpen}
              aria-controls="birthday-song-player"
              title="Open Kalank Title Track"
            >
              <span>{songPlayerOpen ? '✕' : '🎵'}</span>
            </button>
          </div>
        </div>
        {songPlayerOpen && (
          <div id="birthday-song-player" className="mt-2 p-2.5 bg-white/95 rounded-2xl shadow-lg border border-pink-200">
            <p className="mb-1.5 text-center text-xs font-fun font-bold text-pink-700">A song for you 💖</p>
            <iframe
              className="w-full aspect-video rounded-xl"
              src={SONG_EMBED_URL}
              title="Kalank Title Track on YouTube"
              allow="encrypted-media; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        )}
        <div className="flex justify-between items-center px-4 mt-1 text-[10px] font-hand text-pink-500 font-bold opacity-80">
          <span className={currentChapter === 1 ? 'invisible' : ''}>« swipe right</span>
          <span className="tracking-wider">swipe left / right to turn pages</span>
          <span className={currentChapter === totalChapters ? 'invisible' : ''}>swipe left »</span>
        </div>
      </header>

      {/* Main slider */}
      <main className="w-full max-w-sm sm:max-w-md overflow-hidden relative z-10 my-auto py-1">
        <div className="chapter-slider-container" style={{ transform: `translateX(${sliderOffset}%)` }}>
          {/* ===================== CHAPTER 1 ===================== */}
          <section className={`chapter-slide flex flex-col items-center px-2 ${currentChapter === 1 ? 'active-slide' : ''}`}>
            <div className="text-center my-1 relative">
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-pink-500 uppercase drop-shadow-sm font-fun leading-tight">
                DO YOU
                <br />
                WANT A
                <br />
                <span className="text-pink-600 tracking-wider">SURPRISE??</span>
              </h1>
              <div className="absolute -right-4 -top-2 rotate-12 text-2xl animate-bounce">💌</div>
            </div>

            {/* Retro camera */}
            <div className="relative w-full max-w-[325px] bg-gradient-to-b from-[#e3e2dc] via-[#f1f0ea] to-[#cecdc5] p-3 rounded-[32px] shadow-xl border-4 border-[#b7b5a8] my-2">
              <div className="flex items-center justify-between px-3 pb-1.5 pt-0.5 border-b border-gray-300/80">
                <div className="flex items-center space-x-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-stone-700 inline-block shadow-inner" />
                  <span className="w-2 h-2 rounded-full bg-pink-400 inline-block animate-ping" />
                  <span className="text-[9px] font-mono tracking-widest text-stone-500 font-bold ml-1">CYBER·CAM</span>
                </div>
                <div className="w-7 h-3.5 rounded bg-stone-200 border border-stone-400 shadow-inner flex items-center justify-center">
                  <div className="w-5 h-1.5 bg-stone-300 rounded-sm" />
                </div>
              </div>
              <div className="relative mt-2 p-1.5 bg-[#2d2f33] rounded-2xl shadow-inner border-2 border-stone-400">
                <div
                  className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-pink-100 flex items-center justify-center cursor-pointer"
                  onClick={() => openPhotoPreview(IMG[24], 'My Favorite Person', 'The smile that lights up my whole world ✨')}
                >
                  <img alt="Birthday Girl In Cybercam" className="w-full h-full object-cover object-[50%_20%]" src={IMG[24]} />
                  <div className="absolute top-2 left-2 flex items-center space-x-1 bg-black/50 px-2 py-0.5 rounded text-[10px] text-pink-300 font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    <span>REC [00:24]</span>
                  </div>
                  <div className="absolute bottom-2 right-2 bg-black/50 px-2 py-0.5 rounded text-[10px] text-white font-mono">ISO 100 ✦ F2.8</div>
                  <div className="absolute bottom-2 left-2 text-xs bg-white/95 px-2 py-0.5 rounded-full text-pink-600 font-bold font-hand shadow">My Favorite Person 🌸</div>
                </div>
              </div>
              <div className="flex items-center justify-between mt-2.5 px-2 pt-0.5 text-stone-600">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 rounded-full bg-stone-300 border border-stone-400 shadow flex items-center justify-center text-[10px] font-bold">W</div>
                  <div className="w-6 h-6 rounded-full bg-stone-300 border border-stone-400 shadow flex items-center justify-center text-[10px] font-bold">T</div>
                </div>
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-stone-400 via-stone-200 to-stone-100 border-2 border-stone-400 shadow-md flex items-center justify-center">
                  <div className="w-5 h-5 rounded-full bg-stone-300 border border-stone-400 shadow-inner" />
                </div>
              </div>
            </div>

            <div className="relative bg-[#faf7ee] px-4 py-2 mt-1 rounded shadow border border-[#e5dfce] rotate-[-2deg] max-w-[280px]">
              <div className="washi-tape absolute -top-2 left-6 w-12 h-3.5" />
              <p className="font-typewriter text-xs text-stone-700 leading-tight">"You are my sun, my moon, and all of my stars."</p>
            </div>

            <div className="w-full flex items-center justify-center space-x-5 mt-4 mb-1 relative h-16">
              <button
                className="pill-btn-3d px-7 py-3 rounded-full text-white text-lg font-fun font-bold tracking-wider underline decoration-white/70 underline-offset-4 flex items-center space-x-1.5"
                onClick={() => {
                  playNote(659.25, 0.4);
                  triggerConfetti();
                  setTimeout(() => goToChapter(2), 400);
                }}
              >
                <span>YES !!</span>
                <span className="text-sm">💖</span>
              </button>
              <button
                key={noKey}
                className="pill-btn-3d px-7 py-3 rounded-full text-white/95 text-lg font-fun font-bold tracking-wider underline decoration-white/50 underline-offset-4 transition-all duration-200"
                style={{ transform: noBtnTransform.current }}
                onMouseEnter={moveNoButton}
                onTouchStart={moveNoButton}
                onClick={moveNoButton}
              >
                NO!!
              </button>
            </div>
            <p className="text-[11px] font-hand text-pink-600 italic">hint: there's only one right answer hehe 🤭</p>

            <button
              className="mt-2 text-xs font-cute font-bold text-pink-600 hover:text-pink-800 bg-white/80 hover:bg-white border border-pink-300 px-4 py-1.5 rounded-full shadow-sm flex items-center space-x-1 active:scale-95 transition-all"
              onClick={() => goToChapter(2)}
            >
              <span>Next Chapter: Secret Code</span>
              <span>🔒 ➜</span>
            </button>
          </section>

          {/* ===================== CHAPTER 2 ===================== */}
          <section className={`chapter-slide flex flex-col items-center px-2 ${currentChapter === 2 ? 'active-slide' : ''}`}>
            <div className="relative w-full max-w-[325px] flex items-center justify-center my-1">
              <div className="relative w-full p-2.5 bg-pink-100/90 rounded-3xl border-2 border-pink-300 shadow-md flex items-center space-x-2">
                <div className="absolute -top-3 -right-2 text-3xl filter drop-shadow">🧸</div>
                <div className="absolute -bottom-2 -left-2 text-3xl filter drop-shadow">🐰</div>
                <div
                  className="relative w-32 h-32 flex-shrink-0 rounded-full overflow-hidden border-4 border-white shadow-md bg-pink-200 cursor-pointer"
                  onClick={() => openPhotoPreview(IMG[23], 'Locked With Love', 'Forever holding onto each other 💕')}
                >
                  <img alt="Love Lock Couple" className="w-full h-full object-cover object-[50%_20%]" src={IMG[23]} />
                  <div className="absolute inset-0 bg-gradient-to-t from-pink-500/20 to-transparent" />
                </div>
                <div className="text-left flex-1 pl-1">
                  <div className="text-xs font-hand font-bold text-pink-700 leading-tight">Locked with Love 💕</div>
                  <div className="text-sm font-cute font-bold text-pink-900 leading-snug">Enter Secret Code!</div>
                  <div className="text-[11px] text-pink-700 mt-1 font-typewriter">
                    Hint: <span className="font-bold underline">1 4 3 2</span> (I Love You Too)
                  </div>
                  <button
                    className="mt-1.5 text-[10px] bg-white text-pink-600 px-2 py-0.5 rounded-full border border-pink-300 shadow-xs font-bold hover:bg-pink-50"
                    onClick={autoHint}
                  >
                    ✦ Auto-fill passcode (1432)
                  </button>
                </div>
              </div>
            </div>

            <div className="scalloped-box w-full max-w-[315px] p-4 mt-2 flex flex-col items-center border-4 border-white/80">
              <div className="flex items-center justify-center space-x-1.5 text-white mb-2">
                <h2 className="font-serif tracking-widest text-xs uppercase font-extrabold text-stone-900 bg-white/80 px-3 py-0.5 rounded-full">ENTER PASSWORD 🔒</h2>
              </div>
              <div className="flex items-center justify-center space-x-2.5 mb-2.5">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`pin-slot w-9 h-9 rounded-full flex items-center justify-center shadow-inner text-lg font-bold border-2 ${
                      i < enteredCode.length ? 'bg-pink-100 border-pink-400 text-pink-600' : 'bg-white border-pink-200 text-pink-500'
                    }`}
                  >
                    {i < enteredCode.length ? '♥' : '❀'}
                  </div>
                ))}
              </div>
              <div className={`h-4 text-[11px] font-hand text-white font-bold mb-1 ${passcodeOk ? 'text-yellow-100 text-[12px] animate-bounce' : ''}`}>{passcodeMsg}</div>

              <div className="grid grid-cols-4 gap-2 w-full max-w-[270px]">
                {['1', '2', '3', '4', '5', '6', '7', '8', 'BACK', '9', '0', 'RESET'].map((k) => {
                  if (k === 'BACK') {
                    return (
                      <button
                        key={k}
                        className="key-btn w-11 h-11 mx-auto rounded-full bg-white/80 hover:bg-pink-50 text-pink-600 text-base font-fun font-bold shadow-md active:scale-90 transition-transform flex items-center justify-center"
                        onClick={() => setEnteredCode((c) => c.slice(0, -1))}
                      >
                        ⌫
                      </button>
                    );
                  }
                  if (k === 'RESET') {
                    return (
                      <button
                        key={k}
                        className="key-btn w-11 h-11 mx-auto rounded-full bg-white/80 hover:bg-pink-50 text-pink-600 text-base font-fun font-bold shadow-md active:scale-90 transition-transform flex items-center justify-center"
                        onClick={() => {
                          setEnteredCode('');
                          setPasscodeMsg('Enter 4 digits to unlock memories');
                        }}
                      >
                        C
                      </button>
                    );
                  }
                  return (
                    <button
                      key={k}
                      className="key-btn w-11 h-11 mx-auto rounded-full bg-white hover:bg-pink-50 text-pink-600 text-lg font-fun font-bold shadow-md active:scale-90 transition-transform flex items-center justify-center"
                      onClick={() => pressKey(k)}
                    >
                      {k}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              className="mt-2 text-xs font-cute font-bold text-pink-600 hover:text-pink-800 bg-white/80 hover:bg-white border border-pink-300 px-4 py-1.5 rounded-full shadow-sm flex items-center space-x-1 active:scale-95 transition-all"
              onClick={() => goToChapter(3)}
            >
              <span>Skip / Next Chapter: Memories Collage</span>
              <span>📸 ➜</span>
            </button>
          </section>

          {/* ===================== CHAPTER 3 ===================== */}
          <section className={`chapter-slide flex flex-col items-center px-2 ${currentChapter === 3 ? 'active-slide' : ''}`}>
            <div className="flex flex-col items-center my-1">
              <div className="flex items-center space-x-1 font-fun text-lg">
                {[
                  ['H', 'bg-amber-200 text-amber-900', '-4deg'],
                  ['A', 'bg-pink-400 text-white', '3deg'],
                  ['P', 'bg-purple-400 text-white', '-2deg'],
                  ['P', 'bg-rose-400 text-white', '4deg'],
                  ['Y', 'bg-blue-400 text-white', '-3deg'],
                ].map(([ch, cls, rot], idx) => (
                  <span key={`${ch}-${idx}`} className={`cutout-char ${cls}`} style={{ ['--rot' as string]: rot }}>
                    {ch}
                  </span>
                ))}
              </div>
              <div className="flex items-center space-x-1 font-fun text-xl mt-0.5">
                {[
                  ['B', 'bg-purple-600 text-white', '2deg'],
                  ['I', 'bg-yellow-300 text-amber-900', '-4deg'],
                  ['R', 'bg-pink-300 text-stone-900', '3deg'],
                  ['T', 'bg-emerald-400 text-white', '-2deg'],
                  ['H', 'bg-blue-300 text-blue-900', '4deg'],
                  ['D', 'bg-stone-100 text-stone-800', '-3deg'],
                  ['A', 'bg-amber-300 text-amber-950', '2deg'],
                  ['Y', 'bg-red-400 text-white', '-4deg'],
                ].map(([ch, cls, rot]) => (
                  <span key={ch} className={`cutout-char ${cls}`} style={{ ['--rot' as string]: rot }}>
                    {ch}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative w-full bg-white/70 p-3 rounded-3xl border-2 border-pink-200 shadow-lg my-1 overflow-hidden flex flex-col items-center">
              <div
                className="w-full h-40 rounded-2xl overflow-hidden border border-pink-200 shadow-inner relative cursor-pointer"
                onClick={() => openPhotoPreview(IMG[22], 'Cherished Scrapbook Moments', 'Every laugh, every kiss, every second with you ✨')}
              >
                <img alt="Scrapbook Memory Collage" className="w-full h-full object-cover object-[50%_20%]" src={IMG[22]} />
                <div className="absolute inset-0 bg-gradient-to-t from-pink-900/40 via-transparent to-transparent" />
                <div className="absolute bottom-2 left-2 text-white font-hand font-bold text-xs filter drop-shadow">"Making memories with you is my favorite thing to do"</div>
              </div>

              <div
                className="w-full h-36 rounded-2xl overflow-hidden border border-pink-200 shadow-md relative mt-2.5 cursor-pointer"
                onClick={() => openPhotoPreview(IMG[20], 'Sweetest Love Story', 'Forever my girl, my best friend, my soulmate 💕')}
              >
                <img alt="Bouquet and Couple Polaroids Collage" className="w-full h-full object-cover object-[50%_20%]" src={IMG[20]} />
                <div className="washi-tape absolute -top-2 left-5 w-12 h-3.5" />
                <div className="washi-tape absolute -bottom-2 right-5 w-12 h-3.5" />
              </div>

              <div className="w-full relative flex items-center justify-between mt-3 px-1">
                <div className="bg-[#fdf9ee] border border-[#e2d8be] p-2 rounded shadow rotate-[-3deg] max-w-[150px]">
                  <div className="washi-tape absolute -top-2 left-4 w-10 h-3" />
                  <p className="font-typewriter text-[10px] text-stone-800 leading-snug">
                    "All mine?"
                    <br />
                    <strong>"All yours, always."</strong>
                  </p>
                  <div className="text-[9px] text-pink-600 font-hand mt-1">✦ dream view</div>
                </div>
                <div className="flex flex-col items-center space-y-1">
                  <span className="text-3xl filter drop-shadow hover:scale-110 transition-transform">💋</span>
                  <div className="bg-pink-100 border border-pink-300 px-2 py-0.5 rounded-full text-[10px] font-hand font-bold text-pink-700 shadow-xs">Forever My Girl ✨</div>
                  <span className="text-2xl">🍓</span>
                </div>
                <div className="bg-gradient-to-r from-pink-200 to-pink-100 p-2 rounded-xl shadow border border-pink-300 rotate-3 max-w-[110px] text-center">
                  <div className="text-[8px] font-mono font-bold text-stone-700">SONY 12.1 MP</div>
                  <div className="w-9 h-9 mx-auto rounded-full bg-stone-300 border-2 border-stone-400 mt-1 flex items-center justify-center text-[8px] font-mono shadow-inner">✦ LENS</div>
                </div>
              </div>

              <div className="w-full bg-rose-50 border-t border-b border-rose-200 py-1.5 px-3 mt-3 rounded-lg text-center">
                <p className="font-serif italic text-xs text-rose-800 leading-snug">"In a sea of people, my eyes will always search for you."</p>
              </div>
            </div>

            <button className="pill-btn-primary px-6 py-2.5 rounded-full text-white text-sm font-fun font-bold tracking-wider flex items-center space-x-1.5 mt-2" onClick={() => goToChapter(4)}>
              <span>Next: Special Kitty Delivery</span>
              <span>💌 ➜</span>
            </button>
          </section>

          {/* ===================== CHAPTER 4 ===================== */}
          <section className={`chapter-slide flex flex-col items-center px-2 ${currentChapter === 4 ? 'active-slide' : ''}`}>
            <div className="w-full flex justify-around text-lg opacity-85 px-4 mb-1">
              <span>🚩</span>
              <span>🎏</span>
              <span>🎉</span>
              <span>🎀</span>
              <span>🍰</span>
              <span>✨</span>
            </div>

            <div className="w-full max-w-[325px] flex flex-col items-center relative my-1 envelope-3d-scene">
              <div className="w-full flex items-center justify-between px-3 py-1.5 bg-white/80 rounded-2xl border border-pink-200 shadow-sm mb-2 cursor-pointer group" onClick={openEnvelopeModal}>
                <div className="flex items-center space-x-2">
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-pink-300 shadow flex-shrink-0 bg-pink-100">
                    <img alt="Party Hat Kitty Delivery" className="w-full h-full object-cover object-[50%_20%]" src={IMG[21]} />
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-hand font-bold text-pink-700">Special Delivery! 🐾</div>
                    <div className="text-sm font-fun font-bold text-stone-800">Party Kitty has a Letter</div>
                  </div>
                </div>
                <span className="text-xl group-hover:scale-125 transition-transform animate-bounce">💌</span>
              </div>

              <div
                className={`relative w-full min-h-[190px] bg-[#fff6f8] rounded-2xl p-4 shadow-xl border-4 border-pink-200 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 hover:scale-[1.02] active:scale-95 group overflow-hidden ${
                  envelopeOpen ? 'envelope-open' : ''
                }`}
                onClick={openEnvelopeModal}
                role="button"
                tabIndex={0}
              >
                <div className="letter-paper-preview absolute bottom-3 w-[88%] h-[82%] bg-[#fefcf8] border-2 border-dashed border-pink-300/80 rounded-xl shadow-md p-3 flex flex-col justify-start z-0 overflow-hidden pointer-events-none">
                  <div className="w-16 h-2 bg-pink-200 rounded-full mb-2" />
                  <div className="w-full h-1.5 bg-stone-200 rounded-full mb-1" />
                  <div className="w-4/5 h-1.5 bg-stone-200 rounded-full mb-1" />
                  <div className="w-2/3 h-1.5 bg-stone-200 rounded-full mb-2" />
                  <div className="flex items-center justify-between text-[11px] font-hand text-pink-600 mt-auto">
                    <span>Happy Birthday my favourite person...</span>
                    <span>💋</span>
                  </div>
                </div>
                <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-end">
                  <div className="w-full h-[65%] bg-gradient-to-t from-pink-100 to-pink-50/95 border-t-2 border-pink-200/90 rounded-b-xl shadow-inner flex items-center justify-center relative">
                    <svg className="absolute inset-0 w-full h-full opacity-35" preserveAspectRatio="none" viewBox="0 0 100 100">
                      <line stroke="#f472b6" strokeDasharray="2,2" strokeWidth="1.2" x1="0" x2="50" y1="100" y2="45" />
                      <line stroke="#f472b6" strokeDasharray="2,2" strokeWidth="1.2" x1="100" x2="50" y1="100" y2="45" />
                    </svg>
                  </div>
                </div>
                <div className="envelope-flap absolute top-0 inset-x-0 h-16 bg-gradient-to-b from-pink-200 to-pink-100 border-b-2 border-pink-300 rounded-t-xl flex items-center justify-center z-20 shadow-sm">
                  <div className="w-12 h-6 bg-pink-300/60 rounded-b-full shadow-inner flex items-center justify-center text-xs">✉️</div>
                </div>
                <div className="relative z-30 flex flex-col items-center mt-3">
                  <div className="w-14 h-14 rounded-full bg-rose-500 shadow-xl border-4 border-white flex items-center justify-center text-2xl text-white transform group-hover:scale-110 active:scale-95 transition-all duration-300 heart-glow">❤️</div>
                  <div className="text-center mt-2">
                    <span className="text-sm font-hand font-bold text-pink-800 underline decoration-pink-400 group-hover:text-pink-600 transition-colors">tap heart seal to unfold letter</span>
                    <div className="text-[11px] text-stone-500 font-typewriter">✨ tap to open full screen ✨</div>
                  </div>
                </div>
              </div>
              <p className="text-xs text-pink-700 font-hand mt-2 animate-pulse">💌 Tap the envelope or heart seal to read</p>
            </div>

            <button className="pill-btn-primary px-6 py-2.5 rounded-full text-white text-sm font-fun font-bold tracking-wider flex items-center space-x-1.5 mt-2" onClick={() => goToChapter(5)}>
              <span>Next: Make a Wish &amp; Coupons</span>
              <span>🎂 ➜</span>
            </button>
          </section>

          {/* ===================== CHAPTER 5 ===================== */}
          <section className={`chapter-slide flex flex-col items-center px-2 ${currentChapter === 5 ? 'active-slide' : ''}`}>
            <div className="relative w-full max-w-[325px] bg-white/70 p-3.5 rounded-3xl border-2 border-pink-200 shadow-lg flex flex-col items-center my-1">
              <h2 className="text-xl font-fun font-bold text-pink-600 uppercase tracking-tight">✦ Make a Birthday Wish! ✦</h2>
              <p className="text-[11px] font-hand text-stone-600 mb-2 font-bold">Tap candle flame or button below to blow it out!</p>
              <div className="relative w-full max-w-[260px] aspect-[4/3] rounded-2xl overflow-hidden border-2 border-pink-300 shadow-md bg-pink-100 flex items-center justify-center">
                <img alt="Vintage Lambeth Heart Cake" className="w-full h-full object-cover object-[50%_20%]" src={IMG[20]} />
                <div className="absolute inset-0 bg-gradient-to-t from-pink-950/30 via-transparent to-transparent" />
                <div className="absolute bottom-16 flex flex-col items-center cursor-pointer group" onClick={blowOutCandle}>
                  <div className={`text-3xl transition-all duration-300 ${candleBlown ? 'flame-blown' : 'flame-anim'}`}>🔥</div>
                  <div className="w-2.5 h-10 bg-gradient-to-b from-pink-200 via-rose-300 to-pink-400 rounded-sm shadow border border-pink-500 -mt-1 flex flex-col justify-around py-0.5">
                    <span className="w-full h-0.5 bg-white/80" />
                    <span className="w-full h-0.5 bg-white/80" />
                  </div>
                </div>
                <div className="absolute bottom-2 inset-x-2 bg-white/90 py-1 px-2 rounded-lg text-center text-xs font-hand font-bold text-pink-700 shadow border border-pink-200">
                  {candleBlown ? '✨ Wish made! May all your dreams come true! 💖' : '🕯️ Candle is burning bright... Make your wish!'}
                </div>
              </div>
              <button className="mt-2.5 px-4 py-1.5 rounded-full bg-pink-500 hover:bg-pink-600 text-white font-fun text-xs shadow flex items-center space-x-1.5 active:scale-95 transition-all" onClick={blowOutCandle}>
                <span>{candleBlown ? '🕯️ Relight Candle' : '💨 Make a Wish & Blow Candle!'}</span>
              </button>
            </div>

            <div className="w-full max-w-[325px] mt-2 mb-1">
              <div className="flex items-center justify-between px-1 mb-1.5">
                <span className="text-xs font-fun font-bold text-pink-800 uppercase tracking-wider">🎟️ Your Birthday Coupons</span>
                <span className="text-[10px] font-hand text-pink-600 font-bold">tap Claim to redeem!</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-left">
                {COUPONS.map((c) => (
                  <div
                    key={c.id}
                    id={c.id}
                    className={`coupon-card relative p-2 bg-white rounded-xl border-2 border-dashed border-pink-300 shadow-sm transition-colors flex flex-col justify-between ${redeemed[c.id] ? 'is-redeemed' : ''}`}
                  >
                    <div>
                      <div className="text-[10px] font-mono text-pink-500">NO. 00{COUPONS.indexOf(c) + 1} ✦ TICKET</div>
                      <div className="text-xs font-cute font-bold text-stone-800 leading-snug mt-0.5">
                        {c.title} {c.emoji}
                      </div>
                    </div>
                    <button
                      className="claim-btn mt-2 px-2 py-0.5 bg-pink-100 hover:bg-pink-200 border border-pink-300 text-pink-700 rounded-md text-[10px] font-bold self-start active:scale-95"
                      onClick={() => toggleCoupon(c.id)}
                    >
                      Claim 🎟️
                    </button>
                    <div className="stamp-badge absolute inset-0 items-center justify-center bg-pink-600/10 rounded-xl cursor-pointer" onClick={() => toggleCoupon(c.id)}>
                      <span className="border-2 border-pink-600 text-pink-600 px-2 py-0.5 rounded text-[10px] font-typewriter font-bold uppercase bg-white/90">REDEEMED with love 💕</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="w-full max-w-[325px] flex items-center justify-center mt-3 mb-1">
              <button className="pill-btn-primary w-full py-2.5 rounded-full text-white text-sm font-fun font-bold tracking-wider shadow-lg flex items-center justify-center space-x-2" onClick={() => goToChapter(6)}>
                <span>Next: Our Love Story in Pictures</span>
                <span>📸 ➜</span>
              </button>
            </div>
          </section>

          {/* ===================== CHAPTER 6 ===================== */}
          <section className={`chapter-slide flex flex-col items-center px-2 max-h-[82vh] overflow-y-auto custom-scrollbar ${currentChapter === 6 ? 'active-slide' : ''}`}>
            <div className="text-center my-1 relative w-full max-w-[340px]">
              <div className="inline-flex items-center space-x-1.5 bg-white/90 px-3 py-1 rounded-full border border-pink-200 shadow-xs">
                <span className="text-base animate-pulse">📸</span>
                <span className="text-xs font-fun font-bold text-pink-700 uppercase tracking-wider">Chapter 6 ✦ Romantic Gallery</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-pink-600 uppercase font-fun mt-1 leading-tight">Our Love Story in Pictures 📸</h2>
              <p className="text-[11px] font-hand text-pink-800 font-bold">✨ Tap any photo for high-res view &amp; sweet love notes!</p>
            </div>

            {/* Filmstrip */}
            <div className="w-full max-w-[340px] my-2">
              <div className="flex items-center justify-between px-2 mb-1 text-pink-800">
                <span className="text-xs font-fun font-bold flex items-center space-x-1">
                  <span>🎞️</span>
                  <span>Vintage 35mm Filmstrip Roll</span>
                </span>
                <span className="text-[10px] font-hand text-pink-600 font-bold">scroll sideways ➜</span>
              </div>
              <div className="filmstrip-container p-2.5 overflow-hidden">
                <div className="w-full h-3 film-sprocket mb-2 rounded-xs" />
                <div className="flex space-x-3 overflow-x-auto pb-1.5 custom-scrollbar px-1">
                  {[
                    [photoUrl('photo-15.jpg'), 'Pink saree glow ✨', 'Pink Saree Glow ✨', 'Looking at you is my favorite pastime in the whole universe.', '01A'],
                    [photoUrl('photo-04.jpg'), 'Dandiya & You 🌅', 'Dandiya & You 🌅', 'Wrapped in your arms, smiling like nothing else matters.', '02A'],
                    [photoUrl('photo-01.jpg'), 'Special night out 🌟', 'Special Night Out 💖', 'All dressed up, heart beating fast, and falling more in love.', '03A'],
                    [photoUrl('photo-05.jpg'), 'Candid laughs 🥰', 'Candid Laughs 🥰', 'You always capture the goofiest, purest moments of my life.', '04A'],
                    [photoUrl('photo-08.jpg'), 'Party Kitty Vibes 🐾', 'Party Kitty Vibes 🐱', 'Birthday wishes and celebratory hugs wrapped in love.', '05A'],
                    [photoUrl('photo-09.jpg'), 'Rose & Smile 🌹', 'Rose & Smile 🌹', 'Pretty in maroon with a red rose — my favorite view.', '06A'],
                    [photoUrl('photo-12.jpg'), '11 bje hi bol deti hu 😁', 'Sweetest Message 😁', 'Counting down every minute just to wish you first.', '07A'],
                    [photoUrl('photo-14.jpg'), 'Night walk together 🌙', 'Night Walk Together 🌙', 'Even an ordinary evening walk feels magical with you.', '08A'],
                    [photoUrl('photo-16.jpg'), 'Late night selfie 💫', 'Late Night Selfie 💫', 'Just us, cool breeze, and endless smiles.', '09A'],
                    [photoUrl('photo-17.jpg'), 'Mirror cutie 📸', 'Mirror Cutie 📸', 'Always effortlessly cute in every single frame.', '10A'],
                    [photoUrl('photo-13.jpg'), 'White kurta grace 🤍', 'White Kurta Grace 🤍', 'Softest smile that makes my whole day brighter.', '11A'],
                    [photoUrl('photo-02.jpg'), 'Shy Dandiya moment 🙈', 'Shy Dandiya Moment 🙈', 'Covering my eyes because you looked way too gorgeous.', '12A'],
                  ].map(([src, label, title, note, tag]) => (
                    <div
                      key={tag as string}
                      className="flex-shrink-0 w-28 bg-stone-900 p-1.5 rounded-lg border border-pink-400/40 shadow-inner group cursor-pointer"
                      onClick={() => openPhotoPreview(src as string, title as string, note as string)}
                    >
                      <div className="w-full aspect-[4/3] rounded overflow-hidden relative">
                        <img alt={label as string} className="w-full h-full object-cover object-[50%_20%] group-hover:scale-105 transition-transform duration-300" src={src as string} />
                        <div className="absolute bottom-1 right-1 bg-black/60 text-[8px] font-mono text-yellow-300 px-1 rounded">{tag}</div>
                      </div>
                      <div className="text-[9px] font-hand text-pink-200 text-center mt-1 truncate">{label}</div>
                    </div>
                  ))}
                </div>
                <div className="w-full h-3 film-sprocket mt-2 rounded-xs" />
              </div>
            </div>

            {/* Polaroids */}
            <div className="w-full max-w-[340px] flex flex-col space-y-3.5 my-2">
              {[
                {
                  id: 'galleryPolaroid1',
                  title: '"The day my smile got bigger 💕"',
                  date: 'Sept 18 • Sunny Afternoon',
                  note: 'You make ordinary days feel like a whimsical fairytale.',
                  previewTitle: 'The day my smile got bigger 💕',
                  rot: '-rotate-1',
                  tape: 'left-8',
                  sticker: '🌸',
                  stickerPos: 'top-2 left-2',
                  memTag: '✦ MEMORY #01',
                  memPos: 'bottom-1.5 left-2',
                  badgePos: 'top-2 right-2',
                },
                {
                  id: 'galleryPolaroid2',
                  title: '"Sunset & You 🌅"',
                  date: 'Golden Pier Walk • 7:15 PM',
                  note: 'Out of everyone in this crowded world, my heart chose you without a second thought.',
                  previewTitle: 'Sunset & You 🌅',
                  rot: 'rotate-1',
                  tape: 'right-8',
                  sticker: '💋',
                  stickerPos: 'bottom-2 left-2',
                  memTag: '✦ MEMORY #02',
                  memPos: 'bottom-1.5 right-2',
                  badgePos: 'top-2 left-2',
                },
                {
                  id: 'galleryPolaroid3',
                  title: '"Candid laughs 🥰"',
                  date: 'Sweet memories in the car • Laughing endlessly',
                  note: 'Your laugh is still my absolute favorite melody in the entire world.',
                  previewTitle: 'Candid laughs 🥰',
                  rot: '-rotate-1',
                  tape: 'left-12',
                  sticker: '🍓',
                  stickerPos: 'top-2 left-2',
                  memTag: '✦ MEMORY #03',
                  memPos: 'bottom-1.5 left-2',
                  badgePos: 'top-2 right-2',
                },
              ].map((p) => (
                <div
                  key={p.id}
                  className={`polaroid-frame rounded-2xl bg-white border border-pink-200 shadow-md relative ${p.rot} hover:rotate-0 transition-transform duration-300 cursor-pointer group`}
                  onClick={() => openPhotoPreview(polaroidSrc[p.id], p.previewTitle, p.note)}
                >
                  <div className={`washi-tape absolute -top-2.5 ${p.tape} w-14 h-4 z-10`} />
                  <div className={`absolute ${p.badgePos} text-xs bg-pink-100/90 text-pink-700 px-2 py-0.5 rounded-full font-bold font-hand shadow-xs z-10`}>
                    <span>🔎 View HD</span>
                  </div>
                  <div className="w-full h-44 rounded-xl overflow-hidden bg-pink-100 relative mt-1 border border-pink-100">
                    <img alt={p.title} className="w-full h-full object-cover object-[50%_20%] group-hover:scale-105 transition-transform duration-300" src={polaroidSrc[p.id]} />
                    <div className={`absolute ${p.memPos} bg-black/50 text-white font-mono text-[9px] px-1.5 py-0.5 rounded`}>{p.memTag}</div>
                    <div className={`absolute ${p.stickerPos} text-lg filter drop-shadow`}>{p.sticker}</div>
                  </div>
                  <div className="flex items-center justify-between px-1 pt-2">
                    <div>
                      <div className="font-hand font-bold text-base text-stone-800 leading-tight">{p.title}</div>
                      <div className="text-[10px] font-typewriter text-pink-600">{p.date}</div>
                    </div>
                    <button
                      className="text-xs bg-pink-100 hover:bg-pink-200 text-pink-700 px-2.5 py-1 rounded-full font-bold font-hand shadow-xs transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        promptSwapPhoto(p.id);
                      }}
                    >
                      Swap 📷
                    </button>
                  </div>
                </div>
              ))}

              {/* Add new memory */}
              <div
                className="w-full p-4 bg-white/80 rounded-2xl border-2 border-dashed border-pink-300 shadow-sm flex flex-col items-center justify-center text-center cursor-pointer hover:bg-pink-50/70 transition-colors group"
                onClick={() => promptSwapPhoto('galleryPolaroid1')}
              >
                <div className="w-12 h-12 rounded-full bg-pink-100 border border-pink-300 text-pink-600 flex items-center justify-center text-2xl mb-1 shadow-inner group-hover:scale-110 transition-transform">📷</div>
                <div className="text-sm font-fun font-bold text-pink-700">+ Add Your Favorite Picture</div>
                <div className="text-[11px] font-hand text-stone-600">Upload a cute new memory together to our scrapbook!</div>
                <button className="mt-2 text-xs bg-gradient-to-r from-pink-500 to-rose-400 text-white font-bold px-4 py-1.5 rounded-full shadow hover:opacity-95 active:scale-95 transition-all">Select From Photos ✨</button>
              </div>
            </div>

            <div className="w-full max-w-[340px] flex items-center justify-center mt-3 mb-2">
              <button className="pill-btn-primary w-full py-2.5 rounded-full text-white text-sm font-fun font-bold tracking-wider shadow-lg flex items-center justify-center space-x-2" onClick={() => goToChapter(7)}>
                <span>Next Chapter: Our Future Dreams</span>
                <span>🚀 ➜</span>
              </button>
            </div>
          </section>

          {/* ===================== CHAPTER 7 ===================== */}
          <section className={`chapter-slide flex flex-col items-center px-2 ${currentChapter === 7 ? 'active-slide' : ''}`}>
            <div className="text-center my-1 relative">
              <div className="inline-flex items-center space-x-1.5 bg-white/80 px-3 py-1 rounded-full border border-pink-200 shadow-xs">
                <span className="text-base">✨</span>
                <span className="text-xs font-fun font-bold text-pink-700 uppercase tracking-wider">Chapter 7 ✦ Future Bucket List</span>
              </div>
              <h2 className="text-2xl font-black tracking-tight text-pink-600 uppercase font-fun mt-1">Our Future Dreams</h2>
              <p className="text-[11px] font-hand text-pink-700 font-bold">Check off our bucket list milestones together! 💕</p>
            </div>

            <div className="w-full max-w-[325px] flex flex-col space-y-3 my-2">
              {[
                {
                  id: 'goal1',
                  label: 'Travel to Paris Together ✈️',
                  desc: '"Picnic near the Eiffel Tower eating fresh strawberry croissants."',
                  meta: '✦ Planned: Autumn 2025',
                  img: IMG[20],
                  previewTitle: 'Paris Sunset Dream ✈️',
                  previewNote: 'Picnics, warm croissants, and holding hands by the Eiffel Tower.',
                  sticker: '✈️',
                  tapePos: 'left-4',
                },
                {
                  id: 'goal2',
                  label: 'Our Cozy Dream Home 🏡',
                  desc: '"A warm sunlit kitchen, cozy bookshelf wall & a fluffy golden retriever puppy!"',
                  meta: '✦ In Progress with love',
                  img: IMG[24],
                  previewTitle: 'Our Cozy Dream Home 🏡',
                  previewNote: 'A warm kitchen, bookshelf wall, and sunny garden mornings.',
                  sticker: '🏡',
                  tapePos: 'right-4',
                },
                {
                  id: 'goal3',
                  label: 'Laughing Forever Together 👵👴',
                  desc: '"Wrinkly smiles, holding hands on porch chairs, still whispering secret jokes."',
                  meta: '✦ Forever promise ❤️',
                  img: IMG[23],
                  previewTitle: 'Growing Old Together 👵👴',
                  previewNote: 'Wrinkled smiles and still laughing like teenagers in love.',
                  sticker: '👵👴',
                  tapePos: 'left-8',
                },
              ].map((g) => (
                <div key={g.id} className="p-3 bg-white/85 rounded-2xl border-2 border-pink-200 shadow-md flex items-center space-x-3 relative overflow-hidden">
                  <div className={`washi-tape absolute -top-1 ${g.tapePos} w-10 h-2.5`} />
                  <div
                    className="relative w-20 h-20 rounded-xl overflow-hidden border border-pink-200 shadow-inner flex-shrink-0 bg-pink-100 cursor-pointer"
                    onClick={() => openPhotoPreview(g.img, g.previewTitle, g.previewNote)}
                  >
                    <img alt={g.label} className="w-full h-full object-cover object-[50%_20%]" src={g.img} />
                    <span className="absolute bottom-1 right-1 text-xs">{g.sticker}</span>
                  </div>
                  <div className="flex-1 text-left">
                    <div className="flex items-center space-x-2">
                      <input
                        id={g.id}
                        type="checkbox"
                        checked={!!goals[g.id]}
                        onChange={() => toggleGoal(g.id)}
                        className="bucket-check w-4 h-4 text-pink-600 rounded border-pink-300 focus:ring-pink-400"
                      />
                      <label htmlFor={g.id} className="text-xs font-fun font-bold text-stone-800 cursor-pointer">
                        {g.label}
                      </label>
                    </div>
                    <p className="text-[11px] font-hand text-pink-700 mt-1 leading-snug">{g.desc}</p>
                    <div className="text-[9px] font-mono text-stone-400 mt-0.5">{g.meta}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="w-full max-w-[325px] bg-gradient-to-r from-pink-100 via-rose-50 to-pink-100 p-3 rounded-2xl border-2 border-pink-300 shadow text-center my-1">
              <p className="font-hand font-bold text-sm text-pink-900 leading-tight">"Every chapter with you is my favourite one yet. Happy Birthday my one and only!" 🎂💖</p>
              <div className="flex items-center justify-center space-x-2 mt-2">
                <button className="pill-btn-primary px-4 py-2 rounded-full text-white text-xs font-fun font-bold tracking-wider shadow flex items-center space-x-1" onClick={celebrateBurst}>
                  <span>🎉 Celebrate with Confetti!</span>
                </button>
                <button className="pill-btn-3d px-3 py-2 rounded-full text-white text-xs font-fun font-bold tracking-wider flex items-center space-x-1" onClick={() => goToChapter(1)}>
                  <span>🔄 Replay Scrapbook</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Nav arrows */}
      <div className="fixed inset-y-0 left-1 z-30 flex items-center pointer-events-none">
        <button
          className={`pointer-events-auto w-9 h-9 rounded-full bg-white/80 hover:bg-white text-pink-600 border border-pink-300 shadow-md flex items-center justify-center text-sm font-bold active:scale-90 transition-all ${
            currentChapter === 1 ? 'opacity-0 pointer-events-none' : ''
          }`}
          onClick={prevPage}
          title="Previous Page"
        >
          ◀
        </button>
      </div>
      <div className="fixed inset-y-0 right-1 z-30 flex items-center pointer-events-none">
        <button
          className={`pointer-events-auto w-9 h-9 rounded-full bg-white/80 hover:bg-white text-pink-600 border border-pink-300 shadow-md flex items-center justify-center text-sm font-bold active:scale-90 transition-all ${
            currentChapter === totalChapters ? 'opacity-0 pointer-events-none' : ''
          }`}
          onClick={nextPage}
          title="Next Page"
        >
          ▶
        </button>
      </div>

      {/* Footer */}
      <footer className="w-full max-w-sm sm:max-w-md px-3 pt-1 z-30">
        <div className="flex items-center justify-between bg-white/85 backdrop-blur-md px-3 py-1.5 rounded-full border border-pink-200 shadow-md text-xs font-hand font-bold text-pink-800">
          <button className="text-pink-600 hover:underline cursor-pointer" onClick={prevPage}>« Prev</button>
          <div className="flex items-center space-x-1.5">
            <span>Chapter {currentChapter} of {totalChapters}</span>
            <span className="text-stone-300">|</span>
            <select
              value={currentChapter}
              onChange={(e) => goToChapter(parseInt(e.target.value, 10))}
              className="bg-pink-50 border border-pink-200 text-pink-700 text-[11px] rounded-md py-0.5 px-1 font-cute focus:ring-1 focus:ring-pink-400 focus:outline-none"
            >
              <option value="1">1: The Question</option>
              <option value="2">2: Secret Passcode</option>
              <option value="3">3: Memories Collage</option>
              <option value="4">4: Kitty's Delivery</option>
              <option value="5">5: Candle & Wish</option>
              <option value="6">6: Pictures Gallery</option>
              <option value="7">7: Future Dreams</option>
            </select>
          </div>
          <button className="text-pink-600 hover:underline cursor-pointer" onClick={nextPage}>Next »</button>
        </div>
      </footer>

      {/* Letter modal */}
      {envelopeOpen && (
        <div
          id="fullscreenLetterOverlay"
          className="fixed inset-0 z-50 bg-stone-900/65 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 opacity-100 fullscreen-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeEnvelopeModal();
          }}
        >
          <div
            className={`letter-flip-card w-full max-w-[390px] max-h-[92vh] bg-[#fbf8f1] rounded-[32px] p-5 sm:p-6 shadow-2xl border-4 border-[#ebd8c5] relative flex flex-col overflow-y-auto paper-texture ${
              letterVisible ? 'unfolded-state' : 'folded-state'
            }`}
          >
            <div className="w-full flex items-center justify-between pb-2 mb-2 border-b border-pink-200/80">
              <div className="flex items-center space-x-1 text-xs font-hand font-bold text-pink-600">
                <span>💌 From My Heart To Yours</span>
                <span>✨</span>
              </div>
              <button
                className="w-8 h-8 rounded-full bg-pink-100 hover:bg-pink-200 text-pink-700 flex items-center justify-center font-bold text-base shadow-sm border border-pink-300 transition-transform active:scale-90"
                onClick={closeEnvelopeModal}
                title="Close and fold letter"
              >
                ✕
              </button>
            </div>

            <div className="relative w-full flex items-center justify-between my-2">
              <div
                className="polaroid-frame -rotate-3 hover:rotate-0 transition-transform w-36 shadow-lg bg-white relative cursor-pointer"
                onClick={() => openPhotoPreview(IMG[20], 'Forever Us 💕', 'My best friend, my rock, my favorite human.')}
              >
                <div className="washi-tape absolute -top-2 left-6 w-12 h-3.5" />
                <img alt="Sweet Couple Kiss" className="w-full h-28 object-cover object-[50%_20%] rounded-sm" src={IMG[20]} />
                <div className="text-[10px] font-hand text-pink-700 text-center mt-1 font-bold">Forever us 💖</div>
              </div>
              <div className="flex flex-col items-center justify-center space-y-2 pr-2">
                <div className="flex items-center space-x-2">
                  <span className="text-3xl filter drop-shadow hover:scale-110 transition-transform cursor-pointer">💐</span>
                  <span className="text-3xl filter drop-shadow hover:scale-110 transition-transform cursor-pointer">🎂</span>
                </div>
                <div className="bg-pink-100 px-2.5 py-1 rounded-full border border-pink-300 shadow-sm flex items-center space-x-1.5">
                  <span className="text-sm font-hand font-bold text-pink-800">You &amp; Me</span>
                  <span className="text-lg">💋</span>
                </div>
                <span className="text-xs font-hand text-stone-500 italic">special day ✦ 10.24</span>
              </div>
            </div>

            <article className="font-hand text-lg text-stone-800 leading-snug space-y-3 border-t border-pink-200/80 pt-3.5 my-1">
              <p className="font-bold text-pink-900 text-xl leading-tight">Happy Birthday to the most special person in my life.</p>
              <p>You are not just my girlfriend, but also my best friend, my biggest supporter, and the person who makes my days brighter.</p>
              <p>I love that we've grown up together and I also love that we'll continue to grow up together.</p>
              <p>I don't think I say this enough, but I feel incredibly lucky to have you in my life. Out of everyone, somehow I got you and that still surprises me in the best way.</p>
              <p className="font-bold text-pink-800 text-lg">The way you care, the way you listen, the way you stay... it means more to me than I can ever properly explain. Happy Birthday my love! 🎂💖</p>
            </article>

            <div className="flex items-center justify-between mt-4 pt-3 border-t border-dashed border-pink-300">
              <button className="pill-btn-3d px-5 py-2 rounded-full text-white text-xs font-fun font-bold shadow-md flex items-center space-x-1.5 hover:brightness-105 active:scale-95 transition-all" onClick={closeEnvelopeModal}>
                <span>Fold Letter Back</span>
                <span>💌</span>
              </button>
              <div className="flex items-center space-x-1.5">
                <span className="text-sm font-hand font-bold text-pink-900">With all my love, Always</span>
                <span className="text-2xl filter drop-shadow">💋</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Photo lightbox */}
      {lightbox && (
        <div
          id="photoLightboxModal"
          className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-md flex items-center justify-center p-3 opacity-100 transition-opacity duration-300"
          onClick={(e) => {
            if (e.target === e.currentTarget) closePhotoPreview();
          }}
        >
          <div className="w-full max-w-[360px] bg-white rounded-3xl p-4 shadow-2xl border-4 border-pink-200 relative flex flex-col items-center paper-texture">
            <button
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-pink-500 text-white font-bold flex items-center justify-center shadow-lg border-2 border-white hover:bg-pink-600 transition-colors"
              onClick={closePhotoPreview}
            >
              ✕
            </button>
            <div className="washi-tape absolute -top-3 left-10 w-16 h-4" />
            <div className="w-full max-h-[300px] aspect-[4/3] rounded-2xl overflow-hidden shadow-inner border border-pink-100 bg-pink-50 flex items-center justify-center my-1 relative">
              <img alt="Romantic Preview" className="w-full h-full object-contain" src={lightbox.src} />
              <div className="absolute top-2 right-2 bg-pink-500/80 text-white text-[10px] font-hand font-bold px-2 py-0.5 rounded-full">✦ Our Memory</div>
            </div>
            <div className="w-full text-left mt-2">
              <h3 className="font-fun font-bold text-pink-700 text-base leading-tight">{lightbox.title}</h3>
              <p className="font-hand text-stone-700 text-sm mt-0.5">{lightbox.note}</p>
            </div>
            <div className="w-full flex items-center justify-between border-t border-pink-200 pt-2.5 mt-2">
              <span className="text-xs font-hand font-bold text-pink-600">Send love reaction:</span>
              <div className="flex items-center space-x-2">
                {['❤️', '😍', '🥺', '💋'].map((em) => (
                  <button
                    key={em}
                    className="w-8 h-8 rounded-full bg-pink-100 hover:bg-pink-200 text-base flex items-center justify-center shadow-xs active:scale-125 transition-transform"
                    onClick={() => reactEmoji(em)}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useRef, useState } from "react";
import "../styles/HeroSlideshow.css";

const heroImages = [
  {
    name: "Mountain Escape",
    url: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1600&q=70&auto=format"
  },
  {
    name: "Tropical Paradise",
    url: "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=1600&q=70&auto=format"
  },
  {
    name: "Maldives Beach",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=70&auto=format"
  },
  {
    name: "Paris City Break",
    url: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1600&q=70&auto=format"
  },
  {
    name: "Taj Mahal India",
    url: "https://images.unsplash.com/photo-1548013146-72479768bada?w=1600&q=70&auto=format"
  },
  {
    name: "Japan Adventure",
    url: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1600&q=70&auto=format"
  },
  {
    name: "Alpine Journey",
    url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&q=70&auto=format"
  },
  {
    name: "Island Retreat",
    url: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1600&q=70&auto=format"
  },
  {
    name: "Lakeside Escape",
    url: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1600&q=70&auto=format"
  }
];

// Ripple feel
const TRANSITION_DURATION = 4200; // total ripple time (ms)
const RIPPLE_COOLDOWN = 1400; // min gap between cursor ripples
const MIN_MOVE_DISTANCE = 80; // min cursor travel (px) for next ripple
const EASE_POWER = 1.6; // lower = gentler expansion

// Auto-advance (idle / mobile)
const AUTO_IDLE_DELAY = 10000; // cursor idle 10 sec aana appuram auto start
const AUTO_INTERVAL = 12000;   // auto ripples ku idaiyila 12 sec gap

// Preloading
const PRELOAD_NOW = 2; // images loaded immediately
const PRELOAD_REST_DELAY = 1200; // rest are loaded after this delay (ms)

// Pond rings
const RING_OFFSETS = [0, 38, 80, 130];
const RING_WAVELENGTH = 38;
const DISTORTION = 0.035; // raise to 0.06 for stronger wobble

function HeroSlideshow() {
  const [activeIndex, setActiveIndex] = useState(0);

  const slideshowRef = useRef(null);
  const canvasRef = useRef(null);

  const loadedImagesRef = useRef({});
  const activeRipplesRef = useRef([]);
  const latestIndexRef = useRef(0);
  const lastTriggerTimeRef = useRef(0);
  const lastInteractionRef = useRef(performance.now());
  const lastPosRef = useRef({ x: -999, y: -999 });

  // Preload: first images now, the rest a little later
  useEffect(() => {
    const load = (idx) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = heroImages[idx].url;
      img.onload = () => {
        loadedImagesRef.current[idx] = img;
      };
    };

    for (let i = 0; i < Math.min(PRELOAD_NOW, heroImages.length); i++) load(i);

    const timer = setTimeout(() => {
      for (let i = PRELOAD_NOW; i < heroImages.length; i++) load(i);
    }, PRELOAD_REST_DELAY);

    return () => clearTimeout(timer);
  }, []);

  // Canvas animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = slideshowRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrame;

    const resizeCanvas = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { width: rect.width, height: rect.height };
    };

    const getCoverRect = (image, width, height) => {
      const imageRatio = image.naturalWidth / image.naturalHeight;
      const canvasRatio = width / height;
      let drawWidth, drawHeight, offsetX, offsetY;

      if (imageRatio > canvasRatio) {
        drawHeight = height;
        drawWidth = height * imageRatio;
        offsetX = (width - drawWidth) / 2;
        offsetY = 0;
      } else {
        drawWidth = width;
        drawHeight = width / imageRatio;
        offsetX = 0;
        offsetY = (height - drawHeight) / 2;
      }
      return { drawWidth, drawHeight, offsetX, offsetY };
    };

    const circlePath = (x, y, r) => {
      ctx.beginPath();
      ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
      ctx.closePath();
    };

    const renderLoop = () => {
      const { width, height } = resizeCanvas();
      ctx.clearRect(0, 0, width, height);

      const now = performance.now();
      const currentRipples = activeRipplesRef.current;

      if (currentRipples.length > 0) {
        let completedIndex = null;
        const remainingRipples = [];

        currentRipples.forEach((ripple) => {
          const elapsed = now - ripple.startTime;
          const progress = Math.min(elapsed / TRANSITION_DURATION, 1);
          const image = loadedImagesRef.current[ripple.index];

          if (image && image.complete && image.naturalWidth > 0) {
            const eased = 1 - Math.pow(1 - progress, EASE_POWER);

            const maxRadius =
              Math.max(
                Math.hypot(ripple.x, ripple.y),
                Math.hypot(width - ripple.x, ripple.y),
                Math.hypot(ripple.x, height - ripple.y),
                Math.hypot(width - ripple.x, height - ripple.y)
              ) + 160;

            const radius = eased * maxRadius;
            const { drawWidth, drawHeight, offsetX, offsetY } = getCoverRect(
              image,
              width,
              height
            );

            const strength = Math.sin(progress * Math.PI);

            // 1) Reveal next image inside the circle
            ctx.save();
            circlePath(ripple.x, ripple.y, radius);
            ctx.clip();
            ctx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);
            ctx.restore();

            // 2) Refraction bands
            RING_OFFSETS.forEach((offset, i) => {
              const ringRadius = radius - offset;
              if (ringRadius <= 4) return;

              const falloff = 1 - i / (RING_OFFSETS.length + 1);
              const scale = 1 + DISTORTION * strength * falloff;

              ctx.save();
              ctx.beginPath();
              ctx.arc(ripple.x, ripple.y, ringRadius, 0, Math.PI * 2);
              ctx.arc(
                ripple.x,
                ripple.y,
                Math.max(0, ringRadius - RING_WAVELENGTH * 0.55),
                0,
                Math.PI * 2,
                true
              );
              ctx.clip("evenodd");

              ctx.translate(ripple.x, ripple.y);
              ctx.scale(scale, scale);
              ctx.translate(-ripple.x, -ripple.y);
              ctx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);
              ctx.restore();
            });

            // 3) Water highlights
            RING_OFFSETS.forEach((offset, i) => {
              const ringRadius = radius - offset;
              if (ringRadius <= 4) return;

              const falloff = 1 - i / (RING_OFFSETS.length + 1);
              const alpha = (1 - progress) * 0.55 * falloff;
              if (alpha <= 0.01) return;

              ctx.save();
              ctx.lineWidth = 5;
              ctx.strokeStyle = `rgba(0, 20, 40, ${alpha * 0.35})`;
              circlePath(ripple.x, ripple.y, ringRadius - 5);
              ctx.stroke();
              ctx.restore();

              ctx.save();
              ctx.lineWidth = 2;
              ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
              ctx.shadowColor = `rgba(255, 255, 255, ${alpha})`;
              ctx.shadowBlur = 10;
              circlePath(ripple.x, ripple.y, ringRadius);
              ctx.stroke();
              ctx.restore();
            });
          }

          if (progress < 1) {
            remainingRipples.push(ripple);
          } else if (!ripple.done) {
            // Keep the final frame one more tick so <img> swaps without flicker
            ripple.done = true;
            remainingRipples.push(ripple);
            completedIndex = ripple.index;
          }
        });

        activeRipplesRef.current = remainingRipples;

        if (completedIndex !== null) {
          setActiveIndex(completedIndex);
        }
      }

      animationFrame = requestAnimationFrame(renderLoop);
    };

    animationFrame = requestAnimationFrame(renderLoop);

    return () => cancelAnimationFrame(animationFrame);
  }, []);

  // Create a ripple at (x, y). Returns false if it was skipped.
  const createRipple = useCallback((x, y) => {
    const nextIndex = (latestIndexRef.current + 1) % heroImages.length;

    // Don't start a ripple for an image that hasn't loaded yet
    if (!loadedImagesRef.current[nextIndex]) return false;

    const now = performance.now();
    lastTriggerTimeRef.current = now;
    lastPosRef.current = { x, y };
    latestIndexRef.current = nextIndex;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setActiveIndex(nextIndex);
      return true;
    }

    activeRipplesRef.current.push({
      id: now + Math.random(),
      index: nextIndex,
      x,
      y,
      startTime: now,
      done: false
    });

    return true;
  }, []);

  // Ripple from a real pointer event
  const triggerRipple = useCallback(
    (event, force = false) => {
      const container = slideshowRef.current;
      if (!container) return;

      // Skip areas marked with data-ripple-ignore (search box, buttons, etc.)
      if (event.target.closest && event.target.closest("[data-ripple-ignore]")) {
        return;
      }

      const now = performance.now();
      lastInteractionRef.current = now;

      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      if (!force) {
        const timeDiff = now - lastTriggerTimeRef.current;
        const dist = Math.hypot(
          x - lastPosRef.current.x,
          y - lastPosRef.current.y
        );
        if (timeDiff < RIPPLE_COOLDOWN || dist < MIN_MOVE_DISTANCE) return;
      }

      createRipple(x, y);
    },
    [createRipple]
  );

  // Auto-advance when the user is idle (also covers mobile)
  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduceMotion) return;

    const timer = setInterval(() => {
      if (document.hidden) return;

      const container = slideshowRef.current;
      if (!container) return;

      const now = performance.now();
      const idle = now - lastInteractionRef.current > AUTO_IDLE_DELAY;
      const spaced = now - lastTriggerTimeRef.current > AUTO_INTERVAL;
      if (!idle || !spaced) return;

      const rect = container.getBoundingClientRect();
      const x = rect.width * (0.25 + Math.random() * 0.5);
      const y = rect.height * (0.25 + Math.random() * 0.5);

      createRipple(x, y);
    }, 1000);

    return () => clearInterval(timer);
  }, [createRipple]);

  const handlePointerEnter = (event) => {
    if (event.pointerType === "touch") return;
    triggerRipple(event, true);
  };

  const handlePointerMove = (event) => {
    if (event.pointerType === "touch") return;
    triggerRipple(event, false);
  };

  const handlePointerDown = (event) => {
    if (event.pointerType !== "touch") return;
    triggerRipple(event, true);
  };

  return (
    <div
      ref={slideshowRef}
      className="hero-slideshow"
      aria-hidden="true"
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
    >
      <img
        className="hero-main-image"
        src={heroImages[activeIndex].url}
        alt={heroImages[activeIndex].name}
        draggable="false"
        fetchPriority="high"
      />

      <canvas ref={canvasRef} className="hero-water-canvas" />
    </div>
  );
}

export default HeroSlideshow;
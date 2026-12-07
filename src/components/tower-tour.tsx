import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { project } from '../lib/residences';
import type { TourCamera } from './tour-canvas';
import './tower-tour.css';

const TourCanvas = lazy(() => import('./tour-canvas'));
const chapters = ['Arrival', 'Facade', 'Terraces', 'Crown'];
const captions = [project.title, 'Facade', 'Terraces', 'Crown'];
const subtitles = ['Residences', 'A closer look at the architecture', 'Open-air waterfront living', `${project.levels} residential levels`];

function Elevation() {
  return <div className="tour-elevation" aria-hidden="true"><div className="tour-building" style={{ '--levels': project.levels } as CSSProperties}>
    {Array.from({ length: project.levels }, (_, i) => <div className={'tour-storey' + (i < 2 ? ' setback' : '')} key={i}>
      <i className="front" /><i className="back" /><i className="east" /><i className="west" /><i className="roof" />
    </div>)}
    <div className="tour-plinth" />
  </div></div>;
}

export function TowerTour({ onStudio }: { onStudio: () => void }) {
  const track = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const percent = useRef<HTMLSpanElement>(null);
  const rig = useRef<TourCamera>({ progress: 0 });
  const [chapter, setChapter] = useState(0);
  const [gl, setGl] = useState(false);
  useEffect(() => {
    const c = document.createElement('canvas');
    try {
      const context = c.getContext('webgl2');
      setGl(Boolean(context));
      context?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch { /* CSS elevation remains available when graphics are disabled. */ }
    const section = track.current!, stage = frame.current!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0, last = -1;
    const draw = () => {
      raf = 0;
      const p = Math.max(0, Math.min(1, -section.getBoundingClientRect().top / Math.max(1, section.offsetHeight - stage.offsetHeight)));
      if (p === last) return;
      last = p;
      const cameraProgress = motion.matches ? 0 : p;
      rig.current.progress = cameraProgress;
      rig.current.invalidate?.();
      stage.style.setProperty('--tour-progress', `${p * 100}%`);
      stage.style.setProperty('--orbit', `${-32 + cameraProgress * 187}deg`);
      stage.style.setProperty('--pitch', `${1 - cameraProgress * 22}deg`);
      stage.style.setProperty('--zoom', `${1 + Math.sin(Math.PI * cameraProgress) * .65}`);
      if (percent.current) percent.current.textContent = `${Math.round(p * 100).toString().padStart(3, '0')}%`;
      setChapter(Math.round(p * (chapters.length - 1)));
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const refresh = () => { last = -1; schedule(); };
    const resize = new ResizeObserver(refresh);
    resize.observe(stage); resize.observe(section);
    window.addEventListener('scroll', schedule, { passive: true });
    motion.addEventListener('change', refresh);
    draw();
    return () => { cancelAnimationFrame(raf); resize.disconnect(); window.removeEventListener('scroll', schedule); motion.removeEventListener('change', refresh); };
  }, []);
  function toShot(index: number) {
    const section = track.current!, stage = frame.current!;
    window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top + index / (chapters.length - 1) * (section.offsetHeight - stage.offsetHeight), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  return <section id="overview" className="tour-track" ref={track} aria-label="Architectural tower tour">
    <div className="tour-frame" ref={frame}>
      <div className="tour-scene" role="img" aria-label={`Illuminated ${project.title} apartment tower, ${chapters[chapter].toLowerCase()} view`}>
        <Elevation />
        {gl && <div className="tour-canvas"><Suspense fallback={null}><TourCanvas rig={rig} /></Suspense></div>}
      </div>
      <div className="tour-copy">
        <p className="tour-kicker">{project.district} <span>/</span> Dubai</p>
        <h1 className="sr-only">{project.title} Residences</h1>
        <div className="tour-caption" key={chapter}>
          <p className="tour-title">{captions[chapter]}</p><p className="tour-subtitle">{subtitles[chapter]}</p>
        </div>
        <button className="tour-enter" onClick={onStudio}>Explore residences <ArrowUpRight size={16} /></button>
      </div>
      <nav className="tour-stops" aria-label="Camera perspectives">{chapters.map((name, i) => <button key={name} aria-label={`View ${name.toLowerCase()}`} aria-current={i === chapter ? 'step' : undefined} onClick={() => toShot(i)}><span>{name}</span><i /></button>)}</nav>
      <div className="tour-footer">
        <button className="tour-scroll" onClick={() => chapter === chapters.length - 1 ? onStudio() : toShot(chapter + 1)}><ArrowDown size={16} />{chapter === chapters.length - 1 ? 'Residence studio' : 'Scroll to explore'}</button>
        <div className="tour-meter" aria-hidden="true"><span ref={percent}>000%</span><i /></div>
        <span className="tour-shot">0{chapter + 1} / 04 <b>{chapters[chapter]}</b></span>
      </div>
    </div>
  </section>;
}

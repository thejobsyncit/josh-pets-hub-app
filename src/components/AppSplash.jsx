import React, { useEffect, useMemo, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { SplashScreen } from '@capacitor/splash-screen';

/*
  AppSplash: animated splash for the Android app only.
  Web port of the React Native SplashScreen (same colours and timing).
  Shows only when Capacitor.isNativePlatform() is true, so the website is unchanged.
  Image: public/splash-logo.png
*/

const PAW_COUNT = 7;
const HOLD_MS = 3000; // time before the exit fade starts (was 4800)
const EXIT_MS = 400;
const SHOP_NAME = 'Josh Pets Hub';
const TAGLINE = 'Love. Care. Companionship.';

const CSS = `
.jph-splash{position:fixed;inset:0;z-index:99999;overflow:hidden;
  background:#EEDC75;
  opacity:1;transform:scale(1);
  transition:opacity ${EXIT_MS}ms cubic-bezier(.55,.05,.9,.5),transform ${EXIT_MS}ms cubic-bezier(.55,.05,.9,.5);}
.jph-splash::before{content:'';position:absolute;inset:0;
  background:linear-gradient(90deg,#fcec8c,#d8ba50);animation:jph-fade 500ms ease-out both;}
.jph-splash.jph-leaving{opacity:0;transform:scale(1.08);}
.jph-splash.jph-leaving-fast{transition-duration:300ms;}

.jph-blob{position:absolute;border-radius:999px;background:rgba(255,255,255,.35);
  animation:jph-fade 900ms ease-out 0ms both;}
.jph-blob-a{left:-60px;top:8%;width:220px;height:220px;}
.jph-blob-b{right:-90px;bottom:12%;width:260px;height:260px;background:rgba(46,125,50,.12);}

.jph-paw-wrap{position:absolute;width:26px;height:26px;pointer-events:none;
  animation:jph-paw 1100ms ease-out both;}
.jph-paw{position:relative;width:26px;height:26px;}
.jph-toe{position:absolute;background:#2e7d32;}

.jph-center{position:absolute;inset:0;display:flex;flex-direction:column;
  align-items:center;justify-content:center;pointer-events:none;}

.jph-logo-in{position:relative;width:min(100vw,68vh);height:min(100vw,68vh);
  animation:jph-logo-in 800ms cubic-bezier(.34,1.56,.64,1) 300ms both;}
.jph-logo-breathe{position:relative;width:100%;height:100%;
  animation:jph-breathe 1600ms ease-in-out 1100ms infinite alternate;}
.jph-logo-img{width:100%;height:100%;object-fit:contain;display:block;}
.jph-ring{position:absolute;left:6%;right:6%;top:6%;bottom:6%;border-radius:999px;
  border:3px solid rgba(46,125,50,.45);animation:jph-ring 1200ms ease-out 600ms both;}

.jph-heart{position:absolute;bottom:40%;color:#e8665a;
  animation:jph-heart 2400ms ease-out infinite both;}

.jph-title-row{display:flex;height:34px;margin-top:-20px;}
.jph-title{font-size:26px;font-weight:800;letter-spacing:.5px;color:#1f4d24;
  display:inline-block;animation:jph-letter 500ms cubic-bezier(.34,1.56,.64,1) both;}
.jph-tag{font-size:13px;color:#1f4d24;margin-top:2px;opacity:.75;
  animation:jph-tag 600ms ease-out 1700ms both;}

.jph-dots{display:flex;gap:8px;margin-top:22px;animation:jph-fade 400ms ease-out 1500ms both;}
.jph-dot{width:9px;height:9px;border-radius:5px;background:#2e7d32;
  animation:jph-dot 1000ms ease-in-out infinite;}

@keyframes jph-fade{from{opacity:0}to{opacity:1}}
@keyframes jph-tag{from{opacity:0}to{opacity:.75}}
@keyframes jph-paw{
  0%{opacity:0;transform:translateY(14px) scale(.4) rotate(var(--rot));}
  22%{opacity:.85;transform:translateY(0) scale(1.1) rotate(var(--rot));}
  32%{opacity:.85;transform:translateY(0) scale(1) rotate(var(--rot));}
  64%{opacity:.85;transform:translateY(0) scale(1) rotate(var(--rot));}
  100%{opacity:0;transform:translateY(0) scale(1) rotate(var(--rot));}
}
@keyframes jph-logo-in{
  0%{opacity:0;transform:scale(.2) rotate(-12deg);}
  60%{opacity:1;}
  100%{opacity:1;transform:scale(1) rotate(0deg);}
}
@keyframes jph-breathe{from{transform:scale(1) translateY(0);}to{transform:scale(1.025) translateY(-4px);}}
@keyframes jph-ring{
  0%{opacity:0;transform:scale(.6);}
  20%{opacity:1;}
  100%{opacity:0;transform:scale(1.35);}
}
@keyframes jph-heart{
  0%{opacity:0;transform:translateY(0) scale(.5);}
  20%{opacity:.9;}
  100%{opacity:0;transform:translateY(-90px) scale(1.1);}
}
@keyframes jph-letter{
  from{opacity:0;transform:translateY(14px);}
  to{opacity:1;transform:translateY(0);}
}
@keyframes jph-dot{
  0%{transform:translateY(0);}
  25%{transform:translateY(-7px);}
  50%{transform:translateY(0);}
  100%{transform:translateY(0);}
}

/* Reduce motion: static logo, name and tagline, no decorations */
.jph-reduce .jph-paw-wrap,
.jph-reduce .jph-heart,
.jph-reduce .jph-dots,
.jph-reduce .jph-ring,
.jph-reduce .jph-blob{display:none;}
.jph-reduce .jph-logo-in,
.jph-reduce .jph-logo-breathe,
.jph-reduce .jph-title,
.jph-reduce .jph-tag{animation:none;}
.jph-reduce .jph-tag{opacity:.75;}
`;

/* Paw drawn with plain divs (same shape as the original) */
function Paw() {
  const toes = [
    [0.02, 0.32, 0.2, 0.28],
    [0.24, 0.08, 0.2, 0.3],
    [0.56, 0.08, 0.2, 0.3],
    [0.78, 0.32, 0.2, 0.28],
    [0.18, 0.46, 0.64, 0.5],
  ];
  return (
    <div className="jph-paw">
      {toes.map(([l, t, w, h], i) => (
        <div
          key={i}
          className="jph-toe"
          style={{
            left: `${l * 100}%`,
            top: `${t * 100}%`,
            width: `${w * 100}%`,
            height: `${h * 100}%`,
            borderRadius: 999,
          }}
        />
      ))}
    </div>
  );
}

export default function AppSplash({ onFinish }) {
  const isApp = Capacitor.isNativePlatform();
  const [visible, setVisible] = useState(isApp);
  const [leaving, setLeaving] = useState(false);

  const reduceMotion = useMemo(() => {
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  }, []);

  useEffect(() => {
    if (!isApp) return;
    SplashScreen.hide({ fadeOutDuration: 150 }).catch(() => {});
  }, [isApp]);

  useEffect(() => {
    if (!isApp) return undefined;
    const hold = reduceMotion ? 1200 : HOLD_MS;
    const exit = reduceMotion ? 300 : EXIT_MS;
    const t1 = setTimeout(() => setLeaving(true), hold);
    const t2 = setTimeout(() => {
      setVisible(false);
      if (onFinish) onFinish();
    }, hold + exit);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [isApp, reduceMotion, onFinish]);

  if (!isApp || !visible) return null;

  const letters = [...SHOP_NAME];
  const logoSrc = `${import.meta.env.BASE_URL}splash-logo.png`;

  return (
    <div
      className={
        'jph-splash' +
        (leaving ? ' jph-leaving' : '') +
        (reduceMotion ? ' jph-reduce jph-leaving-fast' : '')
      }
      role="img"
      aria-label={`${SHOP_NAME} loading`}
    >
      <style>{CSS}</style>

      {/* paw trail, bottom to centre, zig-zag */}
      {Array.from({ length: PAW_COUNT }, (_, i) => {
        const side = i % 2 ? 1 : -1;
        return (
          <div
            key={i}
            className="jph-paw-wrap"
            style={{
              left: `calc(50% + ${side * 26 - 13}px)`,
              top: `${88 - (i * 62) / PAW_COUNT}%`,
              animationDelay: `${i * 110}ms`,
              '--rot': `${side * 12}deg`,
            }}
          >
            <Paw />
          </div>
        );
      })}

      <div className="jph-center">
        <div className="jph-logo-in">
          <div className="jph-logo-breathe">
            <div className="jph-ring" />
            <img className="jph-logo-img" src={logoSrc} alt="" />
            <span className="jph-heart" style={{ left: '22%', fontSize: 18, animationDelay: '1200ms' }}>♥</span>
            <span className="jph-heart" style={{ left: '50%', fontSize: 16, animationDelay: '1700ms' }}>♥</span>
            <span className="jph-heart" style={{ right: '20%', fontSize: 18, animationDelay: '2200ms' }}>♥</span>
          </div>
        </div>

        <div className="jph-title-row" aria-hidden="true">
          {letters.map((ch, i) => (
            <span
              key={i}
              className="jph-title"
              style={{ animationDelay: `${1100 + i * 35}ms` }}
            >
              {ch === ' ' ? '\u00A0' : ch}
            </span>
          ))}
        </div>
        <div className="jph-tag">{TAGLINE}</div>
        <div className="jph-dots">
          {[0, 1, 2].map((i) => (
            <div key={i} className="jph-dot" style={{ animationDelay: `${i * 150}ms` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

import { useId } from 'react';
import type { HeroId } from '../game/types';

export default function HeroArt({ hero, small = false }: { hero: HeroId; small?: boolean }) {
  const uid = useId().replaceAll(':', '');
  const ward = hero === 'warden';
  return <svg viewBox="0 0 360 340" className={`hero-art ${small ? 'small' : ''}`} aria-hidden="true">
    <defs>
      <linearGradient id={`robe${uid}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={ward ? '#8d6a44' : '#5c9e8b'} /><stop offset="1" stopColor={ward ? '#242d2a' : '#133e36'} /></linearGradient>
      <linearGradient id={`light${uid}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={ward ? '#efcb8c' : '#b8e9cf'} /><stop offset="1" stopColor={ward ? '#9d7449' : '#559987'} /></linearGradient>
      <radialGradient id={`halo${uid}`}><stop stopColor={ward ? '#c8a574' : '#76bca3'} stopOpacity=".19" /><stop offset="1" stopColor="#0f2824" stopOpacity="0" /></radialGradient>
    </defs>
    <circle cx="180" cy="164" r="160" fill={`url(#halo${uid})`} />
    <g fill="none" stroke={ward ? '#bc9762' : '#8fc5ac'} opacity=".32">
      <circle cx="180" cy="165" r="123" strokeWidth=".7" /><circle cx="180" cy="165" r="110" strokeDasharray="2 13" />
      <path d="M180 18V42M180 288V312M33 165H57M303 165H327M75 60l17 17M268 253l17 17M75 270l17-17M268 77l17-17" />
      <path d="M180 54 291 165 180 276 69 165Z" strokeWidth=".8" />
    </g>
    <g fill={`url(#light${uid})`}>
      <path d="m72 122 7-9 7 9-7 9Z" /><path d="m273 96 5-7 5 7-5 7Z" /><path d="m291 210 7-9 7 9-7 9Z" /><path d="m54 218 4-6 4 6-4 6Z" />
    </g>
    <path d={ward ? 'M134 140 106 194 74 302Q180 333 286 302L254 194 226 140Z' : 'M140 137 115 178 77 303Q180 330 282 303L246 186 220 137Z'} fill={`url(#robe${uid})`} />
    <path d="M162 157 144 310M197 157 216 310" stroke={ward ? '#ba9861' : '#83bfa7'} opacity=".65" strokeWidth="2" />
    <path d="m129 171 51 41 51-41-25-13h-51Z" fill="#102e29" stroke={ward ? '#b69a69' : '#7ba98a'} />
    <path d="M180 211v93m-32-71 32 29 32-29m-27-9-5 7-5-7 5-7Z" fill="none" stroke={`url(#light${uid})`} strokeWidth="1.5" />
    <path d="M143 115q-2-55 37-56 38 1 38 56l-12 38-26 21-26-21Z" fill="#17342c" />
    <path d="m152 109 28-25 29 25-7 34-22 18-22-18Z" fill={ward ? '#d5b88a' : '#b7cfb0'} />
    <path d="M143 114q-3-56 37-64 41 8 39 65l-16-15-23-20-23 20Z" fill="#112722" stroke={ward ? '#b99b69' : '#8eb69d'} strokeWidth="1.2" />
    <path d={ward ? 'm145 77 35-37 36 37-16-7-20-16-20 16Z' : 'm144 80 36-50 36 50-23-13-13-22-13 22Z'} fill={`url(#light${uid})`} />
    <path d="m159 119 12 2m18 0 12-2m-29 20h16" stroke="#314b36" strokeWidth="2" strokeLinecap="round" />
    <path d="M151 145q-8 16-16 25m74-25q8 16 16 25" stroke={ward ? '#b99b69' : '#8eb69d'} strokeWidth="3" />
    {ward ? <>
      <path d="m114 211 66-25 66 25-10 59-56 28-56-28Z" fill="#182e29" stroke="#c4a474" strokeWidth="2" />
      <path d="m140 221 40-16 40 16-6 35-34 18-34-18Z" fill="none" stroke="#c4a474" />
      <path d="M180 213v51m-24-25h48m-42-14 36 28m-36 0 36-28" stroke="#e1c38d" strokeWidth="2" />
      <circle cx="180" cy="239" r="9" fill="#d9bb81" />
    </> : <>
      <path d="m120 205-9 30 40 13 15-11m74-32 9 30-40 13-15-11" stroke="#b7cfb0" strokeWidth="11" fill="none" strokeLinecap="round" />
      <g fill="none" stroke="#acd9b9"><path d="m133 216 47-37 47 37-47 38Z" /><path d="M133 216h94m-47-37v75M150 202l60 39m0-39-60 39" opacity=".65" /></g>
      <g fill="#bbecd2"><circle cx="150" cy="216" r="5" /><circle cx="180" cy="216" r="6" /><circle cx="210" cy="216" r="5" /></g>
      <path d="m112 232-24 29m160-29 24 29" stroke="#a9c6a2" opacity=".6" />
    </>}
    <path d="M82 305q98 23 196 0" fill="none" stroke={ward ? '#b3986c' : '#89b69b'} opacity=".55" />
  </svg>;
}

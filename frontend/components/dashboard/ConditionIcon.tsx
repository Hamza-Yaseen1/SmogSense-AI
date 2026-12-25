"use client";

import type { AtmosphereCondition } from "./DynamicAtmosphere";

export function ConditionIcon({
  condition,
  size = 96,
}: {
  condition: AtmosphereCondition;
  size?: number;
}) {
  if (condition === "clear") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        className="animate-float-slow drop-shadow-[0_10px_24px_rgba(251,191,36,0.55)]"
      >
        <defs>
          <radialGradient id="sunCore" cx="45%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#fff7b2" />
            <stop offset="55%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#f59e0b" />
          </radialGradient>
        </defs>
        <g className="origin-center animate-spin-slow" stroke="#fde047" strokeWidth="5" strokeLinecap="round">
          <line x1="60" y1="8" x2="60" y2="20" />
          <line x1="60" y1="100" x2="60" y2="112" />
          <line x1="8" y1="60" x2="20" y2="60" />
          <line x1="100" y1="60" x2="112" y2="60" />
          <line x1="23" y1="23" x2="32" y2="32" />
          <line x1="88" y1="88" x2="97" y2="97" />
          <line x1="97" y1="23" x2="88" y2="32" />
          <line x1="32" y1="88" x2="23" y2="97" />
        </g>
        <circle cx="60" cy="60" r="28" fill="url(#sunCore)" />
      </svg>
    );
  }

  if (condition === "partly-hazy") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        className="animate-float-slow drop-shadow-[0_10px_22px_rgba(15,41,66,0.22)]"
      >
        <defs>
          <radialGradient id="sunBehind" cx="45%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </radialGradient>
          <linearGradient id="cloudGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#dbeafe" />
          </linearGradient>
        </defs>
        <circle cx="76" cy="40" r="22" fill="url(#sunBehind)" />
        <path
          d="M28 84h54a18 18 0 0 0 2-36 24 24 0 0 0-46-6 18 18 0 0 0-10 42Z"
          fill="url(#cloudGrad)"
        />
      </svg>
    );
  }

  if (condition === "foggy") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        className="animate-float-slow drop-shadow-[0_10px_22px_rgba(15,41,66,0.25)]"
      >
        <defs>
          <linearGradient id="fogCloud" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
        </defs>
        <path
          d="M26 70h62a17 17 0 0 0 2-34 25 25 0 0 0-48-6 17 17 0 0 0-16 40Z"
          fill="url(#fogCloud)"
        />
        <g stroke="rgba(255,255,255,0.9)" strokeWidth="6" strokeLinecap="round">
          <line x1="22" y1="84" x2="94" y2="84" />
          <line x1="30" y1="98" x2="86" y2="98" />
        </g>
      </svg>
    );
  }

  // heavy-smog
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className="animate-float-slow drop-shadow-[0_10px_22px_rgba(120,83,42,0.3)]"
    >
      <defs>
        <linearGradient id="smogCloud" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#efe6d8" />
          <stop offset="100%" stopColor="#b8a894" />
        </linearGradient>
      </defs>
      <path
        d="M24 68h66a17 17 0 0 0 2-34 25 25 0 0 0-48-6 17 17 0 0 0-20 40Z"
        fill="url(#smogCloud)"
      />
      <g stroke="#f59e0b" strokeWidth="5.5" strokeLinecap="round" opacity="0.85">
        <line x1="20" y1="84" x2="98" y2="84" />
        <line x1="28" y1="98" x2="88" y2="98" />
      </g>
    </svg>
  );
}
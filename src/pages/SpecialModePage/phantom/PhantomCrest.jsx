import { useId } from "react";

export function PhantomCrest({ size = 64, className = "", glow = true }) {
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    return (
        <svg className={className} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
            <defs>
                <radialGradient id={`pc-face-${uid}`} cx="0.4" cy="0.32" r="0.8">
                    <stop offset="0" stopColor="#ffffff" />
                    <stop offset="0.6" stopColor="#e9ecfa" />
                    <stop offset="1" stopColor="#aab1d6" />
                </radialGradient>
                <linearGradient id={`pc-hood-${uid}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#3a3f66" />
                    <stop offset="1" stopColor="#0b0c18" />
                </linearGradient>
                <radialGradient id={`pc-eye-${uid}`} cx="0.5" cy="0.5" r="0.5">
                    <stop offset="0" stopColor="#ffffff" />
                    <stop offset="0.5" stopColor="#bff6ff" />
                    <stop offset="1" stopColor="#57c7ff" stopOpacity="0" />
                </radialGradient>
            </defs>
            <path d="M50 3C70 5 84 22 88 46C91 64 92 80 97 92C88 90 82 86 78 82C74 90 68 95 62 97C58 92 54 90 50 90C46 90 42 92 38 97C32 95 26 90 22 82C18 86 12 90 3 92C8 80 9 64 12 46C16 22 30 5 50 3Z" fill={`url(#pc-hood-${uid})`} stroke="#c9d2f0" strokeOpacity="0.45" strokeWidth="1.2" />
            <path d="M50 16C66 16 76 30 76 50C76 70 66 84 50 89C34 84 24 70 24 50C24 30 34 16 50 16Z" fill={`url(#pc-face-${uid})`} stroke="#1c1f33" strokeWidth="1.2" />
            <path d="M33 47C37 41 45 41 48 48C44 54 37 54 33 47Z" fill="#090a14" />
            <path d="M67 47C63 41 55 41 52 48C56 54 63 54 67 47Z" fill="#090a14" />
            {glow ? <circle cx="41" cy="48" r="5" fill={`url(#pc-eye-${uid})`} /> : null}
            {glow ? <circle cx="59" cy="48" r="5" fill={`url(#pc-eye-${uid})`} /> : null}
            <circle cx="41" cy="48" r="1.7" fill="#e8fbff" />
            <circle cx="59" cy="48" r="1.7" fill="#e8fbff" />
            <path d="M43 71C47 73 53 73 57 71" fill="none" stroke="#1c1f33" strokeOpacity="0.7" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M54 17L51 26L55 31L49 40L52 47" fill="none" stroke="#1a1c2e" strokeWidth="1.1" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
    );
}

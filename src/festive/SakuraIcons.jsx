const PETAL = "M12 11.4 C8.6 9.2 7.6 4.9 10.3 1.4 L12 3.1 L13.7 1.4 C16.4 4.9 15.4 9.2 12 11.4 Z";

export function SakuraBloom(props) {
    return (
        <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true" {...props}>
            {[0, 72, 144, 216, 288].map((turn) => (
                <path key={turn} d={PETAL} transform={`rotate(${turn} 12 12.6)`} />
            ))}
            <g fill="#ffffff" opacity="0.92">
                {[36, 108, 180, 252, 324].map((turn) => (
                    <circle key={turn} cx="12" cy="9.5" r="0.75" transform={`rotate(${turn} 12 12.6)`} />
                ))}
                <circle cx="12" cy="12.6" r="1.1" />
            </g>
        </svg>
    );
}

export function SakuraPetal(props) {
    return (
        <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true" {...props}>
            <path d="M12 22 C4.6 17.4 3 9 8.6 2.4 L12 6 L15.4 2.4 C21 9 19.4 17.4 12 22 Z" />
            <path d="M12 21 C11 16 11 11.6 12 8" stroke="#ffffff" strokeWidth="1" fill="none" opacity="0.5" />
        </svg>
    );
}

export function PaperLantern(props) {
    return (
        <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true" {...props}>
            <path d="M11.4 0 H12.6 V3 H15 V5 C19 6.4 20.4 9 20.4 12 C20.4 15 19 17.6 15 19 V21 H12.6 V24 H11.4 V21 H9 V19 C5 17.6 3.6 15 3.6 12 C3.6 9 5 6.4 9 5 V3 H11.4 Z" />
            <path d="M4.6 9 H19.4 M3.8 12 H20.2 M4.6 15 H19.4" stroke="#ffffff" strokeWidth="0.8" fill="none" opacity="0.7" />
        </svg>
    );
}

type PropsIcono = { className?: string };

/** Un tamiz visto desde arriba: el aro y la malla. */
export function LogoTamiz({ className }: PropsIcono) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <clipPath id="tamiz-malla">
          <circle cx="12" cy="12" r="8.5" />
        </clipPath>
      </defs>
      <g clipPath="url(#tamiz-malla)" stroke="currentColor" strokeWidth="1" opacity="0.55">
        <path d="M0 7.75h24M0 12h24M0 16.25h24M7.75 0v24M12 0v24M16.25 0v24" />
      </g>
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function IconoExterno({ className }: PropsIcono) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 3.5H3.5v9h9V10M9 3.5h3.5V7M12.5 3.5 7 9" />
    </svg>
  );
}

export function IconoLuna({ className }: PropsIcono) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16.5 12.2A7 7 0 0 1 7.8 3.5a7 7 0 1 0 8.7 8.7Z" />
    </svg>
  );
}

export function IconoSol({ className }: PropsIcono) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="3.25" />
      <path d="M10 2v1.75M10 16.25V18M2 10h1.75M16.25 10H18M4.35 4.35l1.24 1.24M14.41 14.41l1.24 1.24M4.35 15.65l1.24-1.24M14.41 5.59l1.24-1.24" />
    </svg>
  );
}

export function IconoBuscar({ className }: PropsIcono) {
  return (
    <svg
      viewBox="0 0 20 20"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="8.75" cy="8.75" r="5.25" />
      <path d="m12.75 12.75 4 4" />
    </svg>
  );
}

export function IconoFlechaIzquierda({ className }: PropsIcono) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M13 8H3M7 4 3 8l4 4" />
    </svg>
  );
}

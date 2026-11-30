import { cn } from "cn"

interface SigaLogoProps {
  className?: string
}

export function SigaLogo({ className }: SigaLogoProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("size-7 shrink-0", className)}
    >
      <rect width="32" height="32" rx="8" fill="#c70036" />
      <path
        d="M9 22.5V14.5C9 10.634 12.134 7.5 16 7.5C19.866 7.5 23 10.634 23 14.5V22.5"
        stroke="#fff1f2"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M12.5 22.5V15C12.5 13.067 14.067 11.5 16 11.5C17.933 11.5 19.5 13.067 19.5 15V22.5"
        stroke="#fff1f2"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="16" cy="16.5" r="1.8" fill="#fff1f2" />
      <path
        d="M7.5 24.5H24.5"
        stroke="#fff1f2"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

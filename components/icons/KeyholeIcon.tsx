import React, { useId } from "react"

export function KeyholeIcon({
  className,
  ...props
}: React.SVGProps<SVGSVGElement>) {
  const gradId = useId()

  return (
    <svg
      width="24"
      height="28"
      viewBox="0 0 28 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="2"
          y1="16"
          x2="26"
          y2="16"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#003865" />
          <stop offset="55%" stopColor="#00757A" />
          <stop offset="100%" stopColor="#00B074" />
        </linearGradient>
      </defs>
      {/* Geometría estilizada de la cerradura KWS: contorno tipo portal keyhole en degradado #003865 -> #00B074 */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14 2C8.477 2 4 6.477 4 12C4 14.95 5.28 17.6 7.31 19.43L4.4 29.2C4.26 29.66 4.6 30.12 5.08 30.12H10.1L11.75 21.55C12.45 21.84 13.21 22 14 22C14.79 22 15.55 21.84 16.25 21.55L17.9 30.12H22.92C23.4 30.12 23.74 29.66 23.6 29.2L20.69 19.43C22.72 17.6 24 14.95 24 12C24 6.477 19.523 2 14 2ZM14 7.5C11.515 7.5 9.5 9.515 9.5 12C9.5 13.56 10.295 14.935 11.5 15.74L10.35 20.5H17.65L16.5 15.74C17.705 14.935 18.5 13.56 18.5 12C18.5 9.515 16.485 7.5 14 7.5Z"
        fill={`url(#${gradId})`}
      />
    </svg>
  )
}

export default KeyholeIcon


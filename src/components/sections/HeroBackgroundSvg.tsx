// Geometría SVG adaptada de BackgroundAnimation con soporte para tema claro/oscuro y prefers-reduced-motion
export default function HeroBackgroundSvg() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none text-text-primary opacity-75"
    >
      <svg
        className="hero-bg-svg h-auto w-full max-w-md"
        viewBox="0 0 602 602"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g opacity="0.22">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M201.337 87.437C193.474 79.5738 180.725 79.5738 172.862 87.437L87.437 172.862C79.5739 180.725 79.5739 193.474 87.437 201.337L400.663 514.563C408.526 522.426 421.275 522.426 429.138 514.563L514.563 429.138C522.426 421.275 522.426 408.526 514.563 400.663L201.337 87.437ZM30.4869 115.912C-8.82897 155.228 -8.82897 218.972 30.4869 258.287L343.713 571.513C383.028 610.829 446.772 610.829 486.088 571.513L571.513 486.088C610.829 446.772 610.829 383.028 571.513 343.713L258.287 30.4869C218.972 -8.82896 155.228 -8.82896 115.912 30.4869L30.4869 115.912Z"
            stroke="url(#hero_radial_0)"
            id="hero_path_0"
          />
          <path
            d="M514.563 201.337C522.426 193.474 522.426 180.725 514.563 172.862L429.138 87.437C421.275 79.5738 408.526 79.5739 400.663 87.437L358.098 130.002L301.148 73.0516L343.713 30.4869C383.028 -8.82896 446.772 -8.82896 486.088 30.4869L571.513 115.912C610.829 155.228 610.829 218.972 571.513 258.287L357.802 471.999L300.852 415.049L514.563 201.337Z"
            stroke="url(#hero_radial_1)"
            id="hero_path_1"
          />
          <path
            d="M243.901 471.999L201.337 514.563C193.474 522.426 180.725 522.426 172.862 514.563L87.437 429.138C79.5739 421.275 79.5739 408.526 87.437 400.663L301.148 186.952L244.198 130.002L30.4869 343.713C-8.82897 383.028 -8.82897 446.772 30.4869 486.088L115.912 571.513C155.228 610.829 218.972 610.829 258.287 571.513L300.852 528.949L243.901 471.999Z"
            stroke="url(#hero_radial_2)"
            id="hero_path_2"
          />
        </g>

        <ellipse
          cx="295.027"
          cy="193.118"
          transform="translate(-295.027 -193.118)"
          rx="1.5"
          ry="1.5"
          fill="var(--accent-secondary)"
        >
          <animateMotion dur="10s" repeatCount="indefinite" rotate="auto">
            <mpath href="#hero_path_2" />
          </animateMotion>
        </ellipse>
        <path
          d="M294.685 193.474L268.932 219.258"
          transform="translate(-294.685 -193.474) rotate(45 294.685 193.474)"
          stroke="url(#hero_linear_3)"
        >
          <animateMotion dur="10s" repeatCount="indefinite" rotate="auto">
            <mpath href="#hero_path_2" />
          </animateMotion>
        </path>

        {/* Se corrige el color hexadecimal incompleto #46737 del gráfico original */}
        <ellipse
          cx="295.027"
          cy="193.118"
          transform="translate(-295.027 -193.118)"
          rx="1.5"
          ry="1.5"
          fill="#F46737"
        >
          <animateMotion
            dur="5s"
            begin="1s"
            repeatCount="indefinite"
            rotate="auto"
          >
            <mpath href="#hero_path_2" />
          </animateMotion>
        </ellipse>
        <path
          d="M294.685 193.474L268.932 219.258"
          transform="translate(-294.685 -193.474) rotate(45 294.685 193.474)"
          stroke="url(#hero_linear_7)"
        >
          <animateMotion
            dur="5s"
            begin="1s"
            repeatCount="indefinite"
            rotate="auto"
          >
            <mpath href="#hero_path_2" />
          </animateMotion>
        </path>

        <ellipse
          cx="476.525"
          cy="363.313"
          rx="1.5"
          ry="1.5"
          transform="translate(-476.525 -363.313) rotate(90 476.525 363.313)"
          fill="var(--accent-secondary)"
        >
          <animateMotion dur="10s" repeatCount="indefinite" rotate="auto">
            <mpath href="#hero_path_0" />
          </animateMotion>
        </ellipse>
        <path
          d="M476.171 362.952L450.417 337.168"
          transform="translate(-476.525 -363.313) rotate(-45 476.171 362.952)"
          stroke="url(#hero_linear_4)"
        >
          <animateMotion dur="10s" repeatCount="indefinite" rotate="auto">
            <mpath href="#hero_path_0" />
          </animateMotion>
        </path>

        <ellipse
          cx="476.525"
          cy="363.313"
          rx="1.5"
          ry="1.5"
          transform="translate(-476.525 -363.313) rotate(90 476.525 363.313)"
          fill="var(--accent-primary)"
        >
          <animateMotion
            dur="12s"
            begin="4s"
            repeatCount="indefinite"
            rotate="auto"
          >
            <mpath href="#hero_path_0" />
          </animateMotion>
        </ellipse>
        <path
          d="M476.171 362.952L450.417 337.168"
          transform="translate(-476.525 -363.313) rotate(-45 476.171 362.952)"
          stroke="url(#hero_linear_11)"
        >
          <animateMotion
            dur="12s"
            begin="4s"
            repeatCount="indefinite"
            rotate="auto"
          >
            <mpath href="#hero_path_0" />
          </animateMotion>
        </path>

        <defs>
          <radialGradient
            id="hero_radial_0"
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="translate(301 301) rotate(90) scale(300)"
          >
            <stop offset="0.333333" stopColor="currentColor" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
          <radialGradient
            id="hero_radial_1"
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="translate(301 301) rotate(90) scale(300)"
          >
            <stop offset="0.333333" stopColor="currentColor" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
          <radialGradient
            id="hero_radial_2"
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="translate(301 301) rotate(90) scale(300)"
          >
            <stop offset="0.333333" stopColor="currentColor" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
          <linearGradient
            id="hero_linear_3"
            x1="295.043"
            y1="193.116"
            x2="269.975"
            y2="218.154"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="var(--accent-secondary)" />
            <stop
              offset="1"
              stopColor="var(--accent-secondary)"
              stopOpacity="0"
            />
          </linearGradient>
          <linearGradient
            id="hero_linear_4"
            x1="476.529"
            y1="363.31"
            x2="451.461"
            y2="338.272"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="var(--accent-secondary)" />
            <stop
              offset="1"
              stopColor="var(--accent-secondary)"
              stopOpacity="0"
            />
          </linearGradient>
          <linearGradient
            id="hero_linear_7"
            x1="165.54"
            y1="93.9578"
            x2="140.472"
            y2="118.996"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#F46737" />
            <stop offset="1" stopColor="#F46737" stopOpacity="0" />
          </linearGradient>
          <linearGradient
            id="hero_linear_11"
            x1="476.529"
            y1="363.31"
            x2="451.461"
            y2="338.272"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="var(--accent-primary)" />
            <stop
              offset="1"
              stopColor="var(--accent-primary)"
              stopOpacity="0"
            />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

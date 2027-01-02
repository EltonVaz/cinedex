type LogoProps = {
  size: number;
  squareColor: string;
  letterColor: string;
};

// Colors are props because `ImageResponse` (app/icon.tsx) can't read CSS variables.
export function Logo({ size, squareColor, letterColor }: LogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="7" fill={squareColor} />
      <path
        fill={letterColor}
        d="M16.2 24.48Q14.02 24.48 12.46 23.72Q10.9 22.96 9.91 21.72Q8.92 20.48 8.44 19.04Q7.97 17.59 7.97 16.23V15.75Q7.97 14.25 8.45 12.79Q8.94 11.32 9.94 10.14Q10.94 8.95 12.47 8.23Q14 7.52 16.09 7.52Q18.27 7.52 19.94 8.33Q21.61 9.15 22.61 10.59Q23.61 12.03 23.79 13.96H20.16Q20 13 19.45 12.31Q18.9 11.63 18.04 11.26Q17.17 10.88 16.09 10.88Q15.01 10.88 14.17 11.26Q13.34 11.63 12.78 12.31Q12.22 13 11.92 13.93Q11.62 14.87 11.62 16.01Q11.62 17.13 11.92 18.07Q12.22 19 12.8 19.7Q13.38 20.39 14.24 20.75Q15.1 21.11 16.2 21.11Q17.87 21.11 19.02 20.3Q20.18 19.49 20.42 18.06H24.03Q23.83 19.82 22.85 21.28Q21.87 22.74 20.19 23.61Q18.51 24.48 16.2 24.48Z"
      />
    </svg>
  );
}

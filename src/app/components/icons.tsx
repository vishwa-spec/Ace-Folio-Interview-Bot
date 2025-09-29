import type { SVGProps } from "react";

export function AceFolioLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      width="1em"
      height="1em"
      {...props}
    >
      <g fill="currentColor">
        <path d="M128 24a104 104 0 1 0 104 104A104.11 104.11 0 0 0 128 24Zm0 192a88 88 0 1 1 88-88a88.1 88.1 0 0 1-88 88Z" />
        <path d="M168 96h-27.32l-14.54 48H112l-4-16H87.23L76 144H64l28-96h12.77L120 96h25.32L159.23 48H172l-28 48h24Z" />
        <path d="m151.23 160-11.32 40-11.31-40H112v48h16v-8h32v8h16v-48Z" />
      </g>
    </svg>
  );
}

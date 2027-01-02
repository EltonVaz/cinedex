import { ImageResponse } from "next/og";
import { Logo } from "./_components/logo";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  // Same values as `accent` and `background` in globals.css.
  return new ImageResponse(
    <Logo size={size.width} squareColor="#ff5a36" letterColor="#0a0a0a" />,
    size,
  );
}

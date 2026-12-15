"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";

/** Renders `value` as a QR code image. Dark navy on white keeps it scannable. */
export function QrImage({ value, size = 240, label }: { value: string; size?: number; label: string }) {
  const [src, setSrc] = useState("");

  useEffect(() => {
    let live = true;
    QRCode.toDataURL(value, { margin: 1, width: size * 2, errorCorrectionLevel: "M", color: { dark: "#0b0b6e", light: "#ffffff" } }).then(
      (url) => live && setSrc(url),
      () => live && setSrc(""),
    );
    return () => {
      live = false;
    };
  }, [value, size]);

  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} width={size} height={size} alt={label} className="rounded-lg bg-white" />
  ) : (
    <div aria-hidden style={{ width: size, height: size }} className="animate-pulse rounded-lg bg-line/70" />
  );
}
"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const Lottie = dynamic(() => import("lottie-react"), { ssr: false });

interface LottiePlayerProps {
  src: string;
  loop?: boolean;
  className?: string;
}

export function LottiePlayer({ src, loop = false, className }: LottiePlayerProps) {
  const [data, setData] = useState<object | null>(null);

  useEffect(() => {
    let active = true;
    fetch(src)
      .then((res) => res.json())
      .then((json) => {
        if (active) setData(json);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [src]);

  if (!data) {
    return <div className={className} aria-hidden="true" />;
  }

  return <Lottie animationData={data} loop={loop} autoplay className={className} />;
}

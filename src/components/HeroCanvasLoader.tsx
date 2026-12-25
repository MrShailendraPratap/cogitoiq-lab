"use client";

import React from "react";
import dynamic from "next/dynamic";
import { HeroCanvasFallback } from "./HeroCanvasFallback";
import type { HeroCanvasProps } from "./HeroCanvas";

const DynamicHeroCanvas = dynamic(() => import("./HeroCanvas"), {
  ssr: false,
  loading: () => <HeroCanvasFallback />,
});

export function HeroCanvasLoader(props: HeroCanvasProps) {
  return <DynamicHeroCanvas {...props} />;
}

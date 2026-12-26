"use client";

import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, Camera, Hand, Loader2, X } from "lucide-react";

export interface GestureControlValues {
  massScale: number;
  orbitalVelocity: number;
  timeDilation: number;
  gestureLabel: string;
}

interface HandGestureTrackerProps {
  active: boolean;
  onUpdate: (values: GestureControlValues) => void;
  onClose: () => void;
}

type TrackerStatus = "loading-model" | "starting-camera" | "tracking" | "error";

const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

function lerp(current: number, target: number, alpha: number) {
  return current + (target - current) * alpha;
}

function dist2D(
  a: { x: number; y: number },
  b: { x: number; y: number }
) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/** Detect if index, middle, ring, and pinky tips are curled close to palm */
function isClosedFist(landmarks: { x: number; y: number }[]) {
  const wrist = landmarks[0];
  const pairs: [number, number][] = [
    [8, 6],   // index tip vs PIP
    [12, 10], // middle tip vs PIP
    [16, 14], // ring tip vs PIP
    [20, 18], // pinky tip vs PIP
  ];
  let curled = 0;
  for (const [tipIdx, pipIdx] of pairs) {
    if (dist2D(landmarks[tipIdx], wrist) < dist2D(landmarks[pipIdx], wrist) * 1.05) {
      curled++;
    }
  }
  return curled >= 4;
}

export function HandGestureTracker({
  active,
  onUpdate,
  onClose,
}: HandGestureTrackerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onUpdateRef = useRef(onUpdate);

  const [status, setStatus] = useState<TrackerStatus>("loading-model");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [gestureLabel, setGestureLabel] = useState<string>("Show your hand");
  const [handDetected, setHandDetected] = useState(false);

  useEffect(() => {
    onUpdateRef.current = onUpdate;
  }, [onUpdate]);

  useEffect(() => {
    if (!active) return;

    let cancelled = false;
    let rafId = 0;
    let stream: MediaStream | null = null;
    let landmarker: {
      detectForVideo: (
        video: HTMLVideoElement,
        timestampMs: number
      ) => { landmarks: { x: number; y: number; z: number }[][] };
      close: () => void;
    } | null = null;

    // Smoothed parameter state across frames
    const smooth = {
      massScale: 1.0,
      orbitalVelocity: 1.0,
      timeDilation: 1.0,
    };
    let lastEmitTime = 0;
    let lastVideoTime = -1;
    let lastLabel = "";
    let lastDetected = false;

    const cleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (stream) {
        for (const track of stream.getTracks()) {
          track.stop();
        }
        stream = null;
      }
      if (landmarker) {
        try {
          landmarker.close();
        } catch {
          // Ignore close errors during teardown
        }
        landmarker = null;
      }
    };

    const start = async () => {
      setStatus("loading-model");
      setErrorMsg(null);
      setGestureLabel("Loading hand model...");
      setHandDetected(false);

      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        setStatus("error");
        setErrorMsg(
          "Camera access requires HTTPS or a browser with webcam support."
        );
        return;
      }

      try {
        // Dynamically load MediaPipe only when user opts in
        const vision = await import("@mediapipe/tasks-vision");
        if (cancelled) return;

        const wasmFileset = await vision.FilesetResolver.forVisionTasks();
        if (cancelled) return;

        const baseOptions = {
          modelAssetPath: MODEL_URL,
        };

        try {
          landmarker = await vision.HandLandmarker.createFromOptions(
            wasmFileset,
            {
              baseOptions: { ...baseOptions, delegate: "GPU" },
              runningMode: "VIDEO",
              numHands: 1,
              minHandDetectionConfidence: 0.55,
              minHandPresenceConfidence: 0.55,
              minTrackingConfidence: 0.5,
            }
          );
        } catch {
          // Fall back cleanly to CPU delegate on devices without WebGL2 compute support
          landmarker = await vision.HandLandmarker.createFromOptions(
            wasmFileset,
            {
              baseOptions: { ...baseOptions, delegate: "CPU" },
              runningMode: "VIDEO",
              numHands: 1,
              minHandDetectionConfidence: 0.55,
              minHandPresenceConfidence: 0.55,
              minTrackingConfidence: 0.5,
            }
          );
        }
        if (cancelled) {
          cleanup();
          return;
        }

        setStatus("starting-camera");
        setGestureLabel("Waiting for camera...");

        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 320 },
            height: { ideal: 240 },
          },
          audio: false,
        });
        if (cancelled) {
          cleanup();
          return;
        }

        const video = videoRef.current;
        if (!video) {
          cleanup();
          return;
        }
        video.srcObject = stream;
        await video.play();
        if (cancelled) {
          cleanup();
          return;
        }

        setStatus("tracking");
        setGestureLabel("Show your hand");

        const connections = vision.HandLandmarker.HAND_CONNECTIONS;

        const loop = () => {
          if (cancelled || !videoRef.current || !landmarker) return;
          const v = videoRef.current;

          if (v.readyState >= 2 && v.currentTime !== lastVideoTime) {
            lastVideoTime = v.currentTime;
            const now = performance.now();
            const result = landmarker.detectForVideo(v, now);
            const canvas = canvasRef.current;
            const ctx = canvas?.getContext("2d");

            if (canvas && ctx) {
              if (canvas.width !== v.videoWidth || canvas.height !== v.videoHeight) {
                canvas.width = v.videoWidth || 320;
                canvas.height = v.videoHeight || 240;
              }
              ctx.clearRect(0, 0, canvas.width, canvas.height);
            }

            if (result.landmarks && result.landmarks.length > 0) {
              const lm = result.landmarks[0];
              if (!lastDetected) {
                lastDetected = true;
                setHandDetected(true);
              }

              // Draw mirrored luminous cyan/amber/coral hand skeleton overlay
              if (canvas && ctx) {
                const w = canvas.width;
                const h = canvas.height;
                ctx.lineWidth = 2;
                ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
                for (const conn of connections) {
                  const a = lm[conn.start];
                  const b = lm[conn.end];
                  if (!a || !b) continue;
                  ctx.beginPath();
                  ctx.moveTo((1 - a.x) * w, a.y * h);
                  ctx.lineTo((1 - b.x) * w, b.y * h);
                  ctx.stroke();
                }

                // Draw pinch line between thumb tip (4) and index tip (8)
                const thumb = lm[4];
                const index = lm[8];
                ctx.beginPath();
                ctx.strokeStyle = "#FF5442";
                ctx.lineWidth = 2.5;
                ctx.moveTo((1 - thumb.x) * w, thumb.y * h);
                ctx.lineTo((1 - index.x) * w, index.y * h);
                ctx.stroke();

                for (let i = 0; i < lm.length; i++) {
                  const p = lm[i];
                  const isPinchTip = i === 4 || i === 8;
                  const isWrist = i === 0;
                  ctx.beginPath();
                  ctx.arc(
                    (1 - p.x) * w,
                    p.y * h,
                    isPinchTip ? 4.5 : isWrist ? 4 : 2.5,
                    0,
                    Math.PI * 2
                  );
                  ctx.fillStyle = isPinchTip
                    ? "#FF5442"
                    : isWrist
                    ? "#F5A623"
                    : "#38BDF8";
                  ctx.fill();
                }
              }

              // Compute scale-invariant gesture metrics
              const wrist = lm[0];
              const middleMcp = lm[9];
              const palmSize = Math.max(0.08, dist2D(wrist, middleMcp));
              const pinchRatio = dist2D(lm[4], lm[8]) / palmSize;
              const fist = isClosedFist(lm);

              // Mirrored palm X controls Orbital Velocity (left = slow, right = fast)
              const palmX = 1 - middleMcp.x;
              const targetVelocity = clamp(0.2 + palmX * 2.3, 0.2, 2.5);

              // Palm Y controls Time Dilation (high = fast, low = slow); fist freezes time
              const targetTime = fist
                ? 0.1
                : clamp(2.0 - middleMcp.y * 1.9, 0.1, 2.0);

              // Pinch gap controls Mass Scale (tight pinch = light, wide = heavy)
              const pinchNorm = clamp((pinchRatio - 0.18) / 0.85, 0, 1);
              const targetMass = fist
                ? smooth.massScale
                : clamp(0.3 + pinchNorm * 1.5, 0.3, 1.8);

              smooth.massScale = lerp(smooth.massScale, targetMass, 0.22);
              smooth.orbitalVelocity = lerp(
                smooth.orbitalVelocity,
                targetVelocity,
                0.2
              );
              smooth.timeDilation = lerp(
                smooth.timeDilation,
                targetTime,
                fist ? 0.35 : 0.2
              );

              const nextLabel = fist
                ? "Fist • Time Freeze"
                : pinchRatio < 0.35
                ? "Pinch • Light Well"
                : pinchRatio > 0.78
                ? "Wide Spread • Heavy"
                : "Open Hand • Live";

              if (nextLabel !== lastLabel) {
                lastLabel = nextLabel;
                setGestureLabel(nextLabel);
              }

              // Emit smoothly throttled updates (~20 Hz) to keep R3F silky smooth
              if (now - lastEmitTime > 50) {
                lastEmitTime = now;
                onUpdateRef.current({
                  massScale: Math.round(smooth.massScale * 100) / 100,
                  orbitalVelocity:
                    Math.round(smooth.orbitalVelocity * 100) / 100,
                  timeDilation: Math.round(smooth.timeDilation * 100) / 100,
                  gestureLabel: nextLabel,
                });
              }
            } else if (lastDetected) {
              lastDetected = false;
              lastLabel = "Show your hand";
              setHandDetected(false);
              setGestureLabel("Show your hand");
            }
          }

          rafId = requestAnimationFrame(loop);
        };

        rafId = requestAnimationFrame(loop);
      } catch (err) {
        if (cancelled) return;
        const name = err instanceof Error ? err.name : "";
        let msg = "Unable to start hand tracking. Please try again.";
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          msg = "Camera permission denied. Allow camera access and retry.";
        } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
          msg = "No webcam detected on this device.";
        } else if (name === "NotReadableError") {
          msg = "Camera is already in use by another app.";
        }
        setStatus("error");
        setErrorMsg(msg);
      }
    };

    start();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [active]);

  if (!active) return null;

  return (
    <div className="absolute left-3.5 top-14 z-20 w-[184px] overflow-hidden rounded-2xl border border-white/15 bg-[#0B0D12]/85 shadow-2xl backdrop-blur-xl sm:w-[216px]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-2.5 py-1.5">
        <div className="flex items-center gap-1.5">
          <span
            className={`h-2 w-2 rounded-full ${
              status === "tracking" && handDetected
                ? "bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]"
                : status === "tracking"
                ? "animate-pulse bg-[#F5A623]"
                : status === "error"
                ? "bg-[#FF5442]"
                : "animate-pulse bg-slate-400"
            }`}
          />
          <span className="text-[10px] font-semibold tracking-wide text-slate-200 uppercase">
            {status === "error" ? "Camera Error" : "Hand Tracking"}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Stop hand gesture tracking"
          className="rounded-md p-0.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Mirrored Video + Landmark Canvas */}
      <div className="relative aspect-[4/3] w-full bg-[#090b10]">
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`h-full w-full -scale-x-100 object-cover ${
            status === "tracking" ? "opacity-80" : "opacity-0"
          }`}
        />
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {status !== "tracking" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 text-center">
            {status === "error" ? (
              <>
                <AlertCircle className="h-5 w-5 text-[#FF5442]" />
                <p className="text-[10px] leading-snug text-slate-300">
                  {errorMsg}
                </p>
              </>
            ) : (
              <>
                {status === "loading-model" ? (
                  <Loader2 className="h-5 w-5 animate-spin text-[#38BDF8]" />
                ) : (
                  <Camera className="h-5 w-5 animate-pulse text-[#F5A623]" />
                )}
                <p className="text-[10px] text-slate-300">
                  {status === "loading-model"
                    ? "Loading MediaPipe model…"
                    : "Requesting webcam…"}
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {/* Live Gesture Pill */}
      {status !== "error" && (
        <div className="flex items-center gap-1.5 border-t border-white/10 px-2.5 py-1.5 text-[10px] text-slate-300">
          <Hand className="h-3 w-3 shrink-0 text-[#38BDF8]" />
          <span className="truncate font-medium">{gestureLabel}</span>
        </div>
      )}
    </div>
  );
}

import { Switch, Route } from "wouter";
import { useEffect, useState } from "react";
import { queryClient } from "@/lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";

const baseRoute = import.meta.env.BASE_URL.replace(/\/$/, "");

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      {baseRoute && <Route path={`${baseRoute}/`} component={Home} />}
      {baseRoute && <Route path={baseRoute} component={Home} />}
      <Route component={NotFound} />
    </Switch>
  );
}

const cursorColors = [
  "#e04f55",
  "#d83f74",
  "#ef5a3c",
  "#f07a2f",
  "#f39a25",
  "#e7bd22",
  "#d8d837",
  "#a9cc3d",
  "#64b857",
  "#35b36f",
  "#25b99a",
  "#2abdc6",
  "#25a9dd",
  "#4f90e6",
  "#6578df",
  "#8768dc",
  "#a85ed4",
  "#cc55c7",
];

function WatercolorCursor() {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [color, setColor] = useState("#8fb7d7");
  const [isPressed, setIsPressed] = useState(false);
  const [isHidden, setIsHidden] = useState(true);

  useEffect(() => {
    const canHover = window.matchMedia("(pointer: fine)").matches;
    if (!canHover) return;

    const isTextTarget = (target: EventTarget | null) =>
      target instanceof Element &&
      Boolean(target.closest("input, textarea, [contenteditable='true']"));

    const handleMove = (event: PointerEvent) => {
      setPosition({ x: event.clientX, y: event.clientY });
      setIsHidden(isTextTarget(event.target));
    };

    const handleDown = (event: PointerEvent) => {
      if (isTextTarget(event.target)) return;
      setColor((currentColor) => {
        const options = cursorColors.filter((candidate) => candidate !== currentColor);
        return options[Math.floor(Math.random() * options.length)] ?? currentColor;
      });
      setIsPressed(true);
    };

    const handleUp = () => setIsPressed(false);
    const handleLeave = () => setIsHidden(true);
    const handleEnter = () => setIsHidden(false);

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerdown", handleDown);
    window.addEventListener("pointerup", handleUp);
    document.documentElement.addEventListener("mouseleave", handleLeave);
    document.documentElement.addEventListener("mouseenter", handleEnter);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
      document.documentElement.removeEventListener("mouseleave", handleLeave);
      document.documentElement.removeEventListener("mouseenter", handleEnter);
    };
  }, []);

  return (
    <div
      className={`watercolor-cursor ${isPressed ? "is-pressed" : ""} ${isHidden ? "is-hidden" : ""}`}
      style={{
        "--cursor-x": `${position.x}px`,
        "--cursor-y": `${position.y}px`,
        "--cursor-color": color,
      } as React.CSSProperties}
    />
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WatercolorCursor />
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

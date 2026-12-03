"use client";

import {
  useRef,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";

interface CustomScrollbarProps {
  children: ReactNode;
  className?: string;
  thumbColor?: string;
  trackColor?: string;
  thumbWidth?: number;
  direction?: "vertical" | "horizontal" | "both";
  /** If set, wraps content in a bounded flex container of this height (px or any CSS value) */
  height?: number | string;
  /** Offset in px from the top for vertical scrollbars (e.g. to start below headers) */
  topOffset?: number;
}

// eslint-disable-next-line react-doctor/no-high-complexity-react-function
export default function CustomScrollbar({
  children,
  className = "",
  thumbColor = "var(--scrollbar-inner-color-thumb, var(--color-accent, #7448f2))",
  trackColor = "var(--scrollbar-inner-track-bg, rgba(49, 23, 135, 0.35))",
  thumbWidth = 10,
  direction = "vertical",
  height,
  topOffset = 0,
}: CustomScrollbarProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const vThumbRef = useRef<HTMLButtonElement>(null);
  const hThumbRef = useRef<HTMLDivElement>(null);
  const [thumbSize, setThumbSize] = useState(48);
  const [thumbPos, setThumbPos] = useState(topOffset);
  const [hThumbSize, setHThumbSize] = useState(48);
  const [hThumbPos, setHThumbPos] = useState(0);
  const [hasScrollableY, setHasScrollableY] = useState(false);
  const [hasScrollableX, setHasScrollableX] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartPos = useRef(0);
  const dragStartScrollPos = useRef(0);
  const rafRef = useRef<number>(0);

  const showVertical = direction === "vertical" || direction === "both";
  const showHorizontal = direction === "horizontal" || direction === "both";

  const updateThumb = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;

    if (showHorizontal) {
      const { scrollWidth, clientWidth, scrollLeft } = el;
      const scrollable = scrollWidth > clientWidth + 2;
      setHasScrollableX(scrollable);
      const minThumb = 48;
      const ratio = clientWidth / Math.max(clientWidth, scrollWidth);
      const maxThumb = Math.max(minThumb, clientWidth - 16);
      const size = scrollable
        ? Math.min(maxThumb, Math.max(minThumb, ratio * clientWidth))
        : minThumb;
      const trackSpace = Math.max(0, clientWidth - size);
      const scrollRange = scrollWidth - clientWidth;
      const pos =
        scrollable && scrollRange > 0
          ? (scrollLeft / scrollRange) * trackSpace
          : 0;
      if (hThumbRef.current) {
        hThumbRef.current.style.transform = `translate3d(${pos}px, 0, 0)`;
        hThumbRef.current.style.width = `${size}px`;
      } else {
        setHThumbSize(size);
        setHThumbPos(pos);
      }
    }

    if (showVertical) {
      const { scrollHeight, clientHeight, scrollTop } = el;
      const scrollable = scrollHeight > clientHeight + 2;
      setHasScrollableY(scrollable);
      const minThumb = 48;
      const trackBottom = showHorizontal ? thumbWidth + 8 : 4;
      const availableHeight = Math.max(
        0,
        clientHeight - (4 + topOffset) - trackBottom,
      );
      const ratio = availableHeight / Math.max(availableHeight, scrollHeight);
      const maxThumb = Math.max(minThumb, availableHeight - 16);
      const size = scrollable
        ? Math.min(maxThumb, Math.max(minThumb, ratio * availableHeight))
        : minThumb;
      const trackSpace = Math.max(0, availableHeight - size);
      const scrollRange = scrollHeight - clientHeight;
      const pos =
        scrollable && scrollRange > 0
          ? (scrollTop / scrollRange) * trackSpace
          : 0;
      if (vThumbRef.current) {
        vThumbRef.current.style.transform = `translate3d(-50%, ${pos}px, 0)`;
        vThumbRef.current.style.height = `${size}px`;
      } else {
        setThumbSize(size);
        setThumbPos(pos);
      }
    }
  }, [showVertical, showHorizontal, topOffset, thumbWidth]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    updateThumb();
    const timer = setTimeout(updateThumb, 50);

    const onScroll = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(updateThumb);
    };
    el.addEventListener("scroll", onScroll, { passive: true });

    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(updateThumb);
    });
    ro.observe(el);

    return () => {
      clearTimeout(timer);
      el.removeEventListener("scroll", onScroll);
      ro.disconnect();
      cancelAnimationFrame(rafRef.current);
    };
  }, [updateThumb]);

  const [activeDragAxis, setActiveDragAxis] = useState<
    "vertical" | "horizontal" | null
  >(null);

  const onThumbMouseDownVertical = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
    setActiveDragAxis("vertical");
    dragStartPos.current = e.clientY;
    dragStartScrollPos.current = containerRef.current?.scrollTop || 0;
  }, []);

  const onThumbMouseDownHorizontal = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
    setActiveDragAxis("horizontal");
    dragStartPos.current = e.clientX;
    dragStartScrollPos.current = containerRef.current?.scrollLeft || 0;
  }, []);

  useEffect(() => {
    if (!isDragging || !activeDragAxis) return;
    const onMouseMove = (e: MouseEvent) => {
      e.preventDefault();
      const el = containerRef.current;
      if (!el) return;

      if (activeDragAxis === "horizontal") {
        const dx = e.clientX - dragStartPos.current;
        const { scrollWidth, clientWidth } = el;
        const trackSpace = clientWidth - hThumbSize;
        if (trackSpace <= 0) return;
        const scrollRange = scrollWidth - clientWidth;
        el.scrollLeft =
          dragStartScrollPos.current + (dx / trackSpace) * scrollRange;
      } else {
        const dy = e.clientY - dragStartPos.current;
        const { scrollHeight, clientHeight } = el;
        const trackBottom = showHorizontal ? thumbWidth + 8 : 4;
        const availableHeight = Math.max(
          0,
          clientHeight - (4 + topOffset) - trackBottom,
        );
        const trackSpace = availableHeight - thumbSize;
        if (trackSpace <= 0) return;
        const scrollRange = scrollHeight - clientHeight;
        el.scrollTop =
          dragStartScrollPos.current + (dy / trackSpace) * scrollRange;
      }
    };
    const onMouseUp = () => {
      setIsDragging(false);
      setActiveDragAxis(null);
    };
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseup", onMouseUp, { passive: true });
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [
    isDragging,
    activeDragAxis,
    thumbSize,
    hThumbSize,
    topOffset,
    thumbWidth,
    showHorizontal,
  ]);

  const onVerticalTrackClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const el = containerRef.current;
    if (!el) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const clickY = e.clientY - rect.top;
    const { scrollHeight, clientHeight } = el;
    const scrollRatio = Math.max(0, Math.min(1, clickY / rect.height));
    el.scrollTop = scrollRatio * (scrollHeight - clientHeight);
  }, []);

  const onHorizontalTrackClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const el = containerRef.current;
    if (!el) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const { scrollWidth, clientWidth } = el;
    const scrollRatio = clickX / rect.width;
    el.scrollLeft = scrollRatio * (scrollWidth - clientWidth);
  }, []);

  const thumbOpacity = 1;

  const inner = (
    <div
      ref={wrapperRef}
      className="relative flex flex-1 flex-col min-h-0 min-w-0"
    >
      {/* Scrollable content with hidden native scrollbar */}
      <div
        ref={containerRef}
        className={`flex-1 min-h-0 min-w-0 no-scrollbar [scrollbar-width:none] [-ms-overflow-style:none] [webkit-overflow-scrolling:touch] ${
          showVertical ? "overflow-y-scroll" : "overflow-y-hidden"
        } ${showHorizontal ? "overflow-x-scroll" : "overflow-x-hidden"} ${className}`}
        data-lenis-prevent
      >
        {children}
      </div>

      {/* Vertical Track — rendered if showVertical AND content has vertical scroll space */}
      {showVertical && hasScrollableY && (
        <div
          role="region"
          aria-label="Vertical scrollbar track"
          onClick={onVerticalTrackClick}
          onMouseDown={(e) => e.stopPropagation()}
          className="absolute right-0 w-[7px] cursor-pointer rounded-full backdrop-blur-md z-[100]"
          style={{
            top: 4 + topOffset,
            bottom: showHorizontal && hasScrollableX ? thumbWidth + 8 : 4,
          }}
        >
          <button
            ref={vThumbRef}
            type="button"
            aria-label="Vertical scrollbar thumb"
            onMouseDown={onThumbMouseDownVertical}
            className={`absolute left-1/2 w-[5px] rounded-full backdrop-blur-md pointer-events-auto bg-gradient-to-b from-[#e7e0fd] via-[#b5a0ff] to-[#5b2ee6] ${isDragging
              ? "cursor-grabbing transition-none"
              : "cursor-grab transition-[opacity,box-shadow] duration-200"
              }`}
            style={{
              top: thumbPos,
              transform: "translateX(-50%)",
              height: thumbSize,
              opacity: thumbOpacity,
            }}
          />
        </div>
      )}

      {/* Horizontal Mask Strip */}
      {showHorizontal && hasScrollableX && (
        <div
          className="pointer-events-none absolute right-0 bottom-0 left-0 z-[90]"
          style={{
            height: thumbWidth + 10,
          }}
        />
      )}

      {/* Horizontal Track — rendered if showHorizontal AND content has horizontal scroll space */}
      {showHorizontal && hasScrollableX && (
        <div
          role="region"
          aria-label="Horizontal scrollbar track"
          onClick={onHorizontalTrackClick}
          onMouseDown={(e) => e.stopPropagation()}
          className="absolute left-1 h-2 cursor-pointer rounded-full z-[100]"
          style={{
            right: showVertical && hasScrollableY ? thumbWidth + 8 : 4,
            bottom: 0,
          }}
        >
          <button
            type="button"
            aria-label="Horizontal scrollbar thumb"
            onMouseDown={onThumbMouseDownHorizontal}
            className={`absolute top-1/2 h-[6px] rounded-full pointer-events-auto bg-gradient-to-r from-[#e7e0fd] to-[#5b2ee6] ${isDragging
              ? "cursor-grabbing transition-none"
              : "cursor-grab transition-[opacity,box-shadow] duration-200"
              }`}
            style={{
              left: hThumbPos,
              transform: "translateY(-50%)",
              width: hThumbSize,
              opacity: thumbOpacity,
            }}
          />
        </div>
      )}
    </div>
  );

  if (height !== undefined) {
    return (
      <div
        className="flex flex-col overflow-hidden"
        style={{
          height: typeof height === "number" ? `${height}px` : height,
        }}
      >
        {inner}
      </div>
    );
  }

  return inner;
}

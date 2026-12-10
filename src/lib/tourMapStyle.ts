import { SHOW_TYPE_EMBLEM_SRC } from "@/components/AnimatedMapPinSvgs";

export type TourPinStyle = "nb-show-type" | "lottie-show-type";
export type TourPinAnimation =
  | "none"
  | "float"
  | "breathe"
  | "bounce"
  | "heartbeat"
  | "pendulum"
  | "spin-y"
  | "jello"
  | "radar-pop"
  | "tremor"
  | "tilt-pop";

export interface TourMapStyleConfig {
  landColor: string;
  waterColor: string;
  highwayColor: string;
  highwayStrokeColor: string;
  arterialColor: string;
  localRoadColor: string;
  borderColor: string;
  cityLabelColor: string;
  roadLabelColor: string;
  showCityLabels: boolean;
  showRoadLabels: boolean;
  showBorders: boolean;
  brightness: number;
  contrast: number;
  saturation: number;
  mapOpacity: number;
  pinStyle: TourPinStyle;
  useUnifiedPinColor: boolean;
  pinColor: string;
  upNextPinColor: string;
  pinStrokeColor: string;
  pinInkColor: string;
  pinScale: number;
  pinGlowPx: number;
  pinGlowColor: string;
  pinBounceHeightPx: number;
  pinBounceSpeedSec: number;
  pinBounceAll: boolean;
  pinAnimation: TourPinAnimation;
  showPinLetter: boolean;
  showVenueLabel: boolean;
  flagPoleColor: string;
  flagPoleWidth: number;
  flagStrokeWidth: number;
  flagEmblemColor: string;
  flagEmblem: string;
  flagWaveSpeedSec: number;
  flagWaveAmp: number;
}

export const DEFAULT_TOUR_MAP_STYLE: TourMapStyleConfig = {
  landColor: "#000000",
  waterColor: "#000000",
  highwayColor: "#6B24AB",
  highwayStrokeColor: "#561487",
  arterialColor: "#43106E",
  localRoadColor: "#310952",
  borderColor: "#6B24AB",
  cityLabelColor: "#F6F3FC",
  roadLabelColor: "#B68CE8",
  showCityLabels: true,
  showRoadLabels: true,
  showBorders: true,
  brightness: 1,
  contrast: 1,
  saturation: 1,
  mapOpacity: 1,
  pinStyle: "nb-show-type",
  useUnifiedPinColor: true,
  pinColor: "#5B2EE6",
  upNextPinColor: "#FFE11A",
  pinStrokeColor: "#F6F3FC",
  pinInkColor: "#F6F3FC",
  pinScale: 1.25,
  pinGlowPx: 10,
  pinGlowColor: "#FFE11A",
  pinBounceHeightPx: 3,
  pinBounceSpeedSec: 0.6,
  pinBounceAll: true,
  pinAnimation: "float",
  showPinLetter: true,
  showVenueLabel: true,
  flagPoleColor: "#F6F3FC",
  flagPoleWidth: 7,
  flagStrokeWidth: 4,
  flagEmblemColor: "#FFE11A",
  flagEmblem: "show-type",
  flagWaveSpeedSec: 1.3,
  flagWaveAmp: 9,
};

export function buildTourMapGoogleStyles(
  cfg: TourMapStyleConfig,
): google.maps.MapTypeStyle[] {
  return [
    { elementType: "geometry", stylers: [{ color: cfg.landColor }] },
    { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
    {
      elementType: "labels.text.fill",
      stylers: [{ color: cfg.cityLabelColor }],
    },
    {
      elementType: "labels.text.stroke",
      stylers: [{ color: cfg.landColor }, { weight: 3 }],
    },
    {
      featureType: "administrative",
      elementType: "geometry.stroke",
      stylers: [
        { color: cfg.borderColor },
        { visibility: cfg.showBorders ? "on" : "off" },
      ],
    },
    {
      featureType: "administrative.locality",
      elementType: "labels",
      stylers: [{ visibility: cfg.showCityLabels ? "on" : "off" }],
    },
    {
      featureType: "poi",
      stylers: [{ visibility: "off" }],
    },
    {
      featureType: "transit",
      stylers: [{ visibility: "off" }],
    },
    {
      featureType: "road.highway",
      elementType: "geometry.fill",
      stylers: [{ color: cfg.highwayColor }],
    },
    {
      featureType: "road.highway",
      elementType: "geometry.stroke",
      stylers: [{ color: cfg.highwayStrokeColor }],
    },
    {
      featureType: "road.arterial",
      elementType: "geometry.fill",
      stylers: [{ color: cfg.arterialColor }],
    },
    {
      featureType: "road.local",
      elementType: "geometry.fill",
      stylers: [{ color: cfg.localRoadColor }],
    },
    {
      featureType: "road",
      elementType: "labels.text.fill",
      stylers: [
        { color: cfg.roadLabelColor },
        { visibility: cfg.showRoadLabels ? "on" : "off" },
      ],
    },
    {
      featureType: "road",
      elementType: "labels",
      stylers: [{ visibility: cfg.showRoadLabels ? "on" : "off" }],
    },
    {
      featureType: "water",
      elementType: "geometry",
      stylers: [{ color: cfg.waterColor }],
    },
    {
      featureType: "water",
      elementType: "labels",
      stylers: [{ visibility: "off" }],
    },
  ];
}

export interface RenderTourMapPinArgs {
  w: number;
  h: number;
  fill: string;
  stroke: string;
  ink: string;
  letter: string;
  showType?: string;
  isNightShow?: boolean;
  showLetter?: boolean;
  isBouncing?: boolean;
  pinAnimation?: TourPinAnimation;
  glowPx?: number;
  flagPoleColor?: string;
  flagPoleWidth?: number;
  flagStrokeWidth?: number;
  flagEmblemColor?: string;
  flagEmblem?: string;
  flagWaveSpeedSec?: number;
  flagWaveAmp?: number;
}

export function renderTourMapPinSvg(
  _style: TourPinStyle,
  args: RenderTourMapPinArgs,
): string {
  const showType = args.showType || "full";
  const animClass =
    args.pinAnimation && args.pinAnimation !== "none"
      ? `tour-pin-anim-${args.pinAnimation}`
      : "";
  const sizePx = Math.round(Math.max(args.w, args.h) * 1.18);

  if (showType === "outdoor" && args.isNightShow) {
    return `<div data-lottie-pin="outdoor-night" data-lottie-glow="${args.fill}" class="${animClass}" style="width:${sizePx}px;height:${sizePx}px;display:flex;align-items:center;justify-content:center;"></div>`;
  }

  const src =
    SHOW_TYPE_EMBLEM_SRC[showType] ||
    SHOW_TYPE_EMBLEM_SRC.full ||
    `/images/tour/show-type-${showType}.png?v=3`;

  return `<div class="${animClass}" style="width:${sizePx}px;height:${sizePx}px;display:flex;align-items:center;justify-content:center;"><img src="${src}" alt="" width="${sizePx}" height="${sizePx}" draggable="false" style="width:100%;height:100%;object-fit:contain;pointer-events:none;" /></div>`;
}

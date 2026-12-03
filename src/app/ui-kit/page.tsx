import type { Metadata } from "next";
import UiKitClient from "./UiKitClient";

export const metadata: Metadata = {
  title: "UI Kit & Form Controls | 7th Heaven",
  description:
    "Complete interactive reference of all 7th Heaven UI controls: inputs, search, dropdowns, buttons, links, radio buttons, checkboxes, toggles, sliders, and feedback states.",
};

export default function UiKitPage() {
  return <UiKitClient />;
}


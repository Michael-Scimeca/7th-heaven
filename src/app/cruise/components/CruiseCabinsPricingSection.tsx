/* eslint-disable react-doctor/no-high-complexity-react-function */
/* eslint-disable react-doctor/duplicate-jsx-subtree */
"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  Ship,
  Globe,
  Map,
  Video,
  FileText,
  Film,
  Flame,
  AlertTriangle,
  HelpCircle,
  CreditCard,
  Calendar as CalendarIcon,
  Compass,
  X,
  ShieldCheck,
  Check,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { SectionBadge } from "@/components/SectionBadge";
import { SectionHeader } from "@/components/SectionHeader";
import GlowInput, { GlowSelect } from "@/components/GlowInput";

const FacebookIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const InstagramIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

import ContentFeatureIcon from "@/components/ContentFeatureIcon";
import SeventhButton from "@/components/SeventhButton";
import SegmentedTabs from "@/components/SegmentedTabs";
import CheckMarkIcon from "@/components/CheckMarkIcon";
import AddCmsButton from "@/components/AddCmsButton";
import CustomDropdown from "@/components/CustomDropdown";
import SegmentedCapsuleSwitch from "@/components/SegmentedCapsuleSwitch";
import HelperText from "@/components/ui/HelperText";
import { useMember } from "@/context/MemberContext";
import { BANDS_DATA } from "../cruiseData";
import { formatPhoneDisplay } from "@/lib/validation";

interface CruiseCabinsPricingSectionProps {
  handleSelectCabin: (selectVal?: string) => void;
  handleSignup: (e: React.FormEvent) => Promise<void>;
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  guests: any[];
  toggleGuestActive: (index: number, active: boolean) => void;
  updateGuest: (index: number, field: string, value: any) => void;
  signature: string;
  setSignature: (sig: string) => void;
  signatureDate: string;
  signupStatus: "idle" | "submitting" | "success" | "error";
  formError: string;
  isPaymentDropdownOpen: boolean;
  setIsPaymentDropdownOpen: React.Dispatch<React.SetStateAction<boolean>>;
  signupCount: number;
  totalGuests: number;
  joinedFans: any[];
  CruiseCard1Section: React.ComponentType<{ formData: any; setFormData: any }>;
  CruiseCard2Section: React.ComponentType<{ formData: any; setFormData: any }>;
  CruiseNotesAndSignatureSection: React.ComponentType<{
    formData: any;
    setFormData: any;
    signature: string;
    setSignature: any;
    signatureDate: string;
  }>;
  PaymentPortalDropdownPanel: React.ComponentType<{
    isOpen: boolean;
    onClose: () => void;
  }>;
  sanityContent?: any;
}

function RoomModalFooterButtons({
  isSaving,
  onCancel,
}: {
  isSaving: boolean;
  onCancel: () => void;
}) {
  return (
    <div className="flex items-center justify-end gap-3 border-t border-white/10 pt-4">
      <button
        type="button"
        onClick={onCancel}
        className="transition-colors cursor-pointer bg-white/10 px-5 py-2.5 hover:bg-white/15"
      >
        Cancel
      </button>
      <button
        type="submit"
        disabled={isSaving}
        className="flex cursor-pointer items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-2.5 shadow-[0_0_20px_rgba(116, 72, 242, 0.4)] transition-[background-color,box-shadow] hover:from-purple-500 hover:to-pink-500 disabled:opacity-50"
      >
        {isSaving ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Saving to Sanity...</span>
          </>
        ) : (
          <span>+ ADD STATEROOM TO SANITY</span>
        )}
      </button>
    </div>
  );
}

function ModalInputField({
  label,
  value,
  onChange,
  placeholder,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  required?: boolean;
}) {
  return (
    <GlowInput
      label={label}
      type="text"
      required={required}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      wrapperClassName="w-full"
    />
  );
}

function CruiseCabinsPricingSectionComponent({
  handleSelectCabin,
  handleSignup,
  formData,
  setFormData,
  guests,
  toggleGuestActive,
  updateGuest,
  signature,
  setSignature,
  signatureDate,
  signupStatus,
  formError,
  isPaymentDropdownOpen,
  setIsPaymentDropdownOpen,
  signupCount,
  totalGuests,
  joinedFans,
  CruiseCard1Section,
  CruiseCard2Section,
  CruiseNotesAndSignatureSection,
  PaymentPortalDropdownPanel,
  sanityContent,
}: CruiseCabinsPricingSectionProps) {
  const { member, isLoggedIn } = useMember();
  const isAdmin = Boolean(
    isLoggedIn &&
    (member?.role === "admin" ||
      member?.role === "crew" ||
      (member as any)?.isAdmin === true),
  );
  const [activePriceYear, setActivePriceYear] = useState<2027 | 2028>(2027);

  const cancellationItems = React.useMemo<{ period: string; fee: string }[]>(() => {
    const customItems = sanityContent?.cruiseInfo?.cancellationItems?.filter(
      (item: any) => !item.year || item.year === String(activePriceYear),
    );
    if (customItems && customItems.length > 0) {
      return customItems.map((item: any) => ({
        period: item.period || item.label || "",
        fee: item.fee || item.value || "",
      }));
    }

    const termsText =
      activePriceYear === 2027
        ? sanityContent?.cruiseInfo?.cancellationTerms2027
        : sanityContent?.cruiseInfo?.cancellationTerms2028;

    if (termsText && typeof termsText === "string") {
      return termsText
        .split("\n")
        .filter(Boolean)
        .map((line: string) => {
          const parts = line.split(":");
          if (parts.length > 1) {
            return {
              period: parts[0] + ":",
              fee: parts.slice(1).join(":").trim(),
            };
          }
          return { period: line, fee: "" };
        });
    }

    return activePriceYear === 2027
      ? [
        { period: "Cancel before May 12, 2026:", fee: "No penalty" },
        { period: "May 12, 2026 – July 12, 2026:", fee: "$50 pp fee" },
        { period: "July 13, 2026 – Sept 10, 2026:", fee: "$100 pp fee" },
        { period: "Sept 11, 2026 – Nov 10, 2026:", fee: "$200 pp fee" },
        { period: "After Nov 10, 2026:", fee: "50% room cost" },
        { period: "After Dec 10, 2026:", fee: "No refund" },
      ]
      : [
        { period: "Cancel before May 13, 2027:", fee: "No penalty" },
        { period: "May 13, 2027 – July 13, 2027:", fee: "$50 pp fee" },
      ];
  }, [sanityContent?.cruiseInfo, activePriceYear]);

  const mounted = React.useSyncExternalStore(
    () => () => { },
    () => true,
    () => false,
  );

  const [isAddRoomModalOpen, setIsAddRoomModalOpen] = useState(false);
  const [addedCabins, setAddedCabins] = useState<any[]>([]);
  const [roomForm, setRoomForm] = useState({
    code: "N5",
    title: "",
    year: "2027",
    price: "",
    badge: "Available",
    status: "info",
    inclusions: "Gratuities Included",
    imagePath: "/images/cruise/n5.jpg",
  });
  const [isSavingRoom, setIsSavingRoom] = useState(false);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [roomSuccess, setRoomSuccess] = useState(false);

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomForm.title || !roomForm.price) {
      setRoomError("Please enter Stateroom Title and Price per Person.");
      return;
    }
    setIsSavingRoom(true);
    setRoomError(null);
    try {
      const res = await fetch("/api/admin/cruise-cabins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(roomForm),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to save stateroom");
      }
      const data = await res.json();

      setAddedCabins((prev) => [...prev, data.cabin]);
      setRoomSuccess(true);
      setTimeout(() => {
        setRoomSuccess(false);
        setIsAddRoomModalOpen(false);
        setRoomForm({
          code: "N5",
          title: "",
          year: String(activePriceYear),
          price: "",
          badge: "Available",
          status: "info",
          inclusions: "Gratuities Included",
          imagePath: "/images/cruise/n5.jpg",
        });
      }, 1000);
    } catch (err: any) {
      setRoomError(err.message || "Network error. Failed to save.");
    } finally {
      setIsSavingRoom(false);
    }
  };

  return (
    <>
      {/* ── SECTION 2: CABINS & PRICING ── */}
      <section
        id="pricing"
        className="site-container page-stack relative z-20 -mt-85 lg:-mt-[460px]"
      >
        <div className="title-group title-group--section max-w-3xl text-left">
          <h2>
            Staterooms &{" "}
            <span className="accent-gradient-text">Cruise Rates</span>
          </h2>
          <p>
            {sanityContent?.sections?.find((s: any) => s.sectionId === "cabins")
              ?.subtitle ||
              "Browse group rate options, prevailing market rates, suite class inclusions, and booking cancellation terms."}
          </p>

          {/* Pricing Year Toggle */}
          <div
            data-lenis-prevent="true"
            data-lenis-prevent-wheel="true"
            data-lenis-prevent-touch="true"
            className="mt-6 max-w-full overflow-x-auto hide-scrollbar py-1 touch-pan-x"
          >
            <SegmentedTabs<2027 | 2028>
              tabs={[
                { id: 2027, label: "2027 Star of the Seas (7-Night)" },
                { id: 2028, label: "2028 Legend of the Seas (8-Night)" },
              ]}
              activeTab={activePriceYear}
              onChange={(year) => setActivePriceYear(Number(year) as 2027 | 2028)}
              layout="flex"
              shape="full"
              size="md"
              className="flex-nowrap inline-flex w-max shrink-0"
              ariaLabel="Pricing year selector"
            />
          </div>
        </div>

        {/* Guidelines Layout: Column 1 max-width 330px, Columns 2-4 fluid */}
        <div className="grid grid-cols-1 gap-6 text-left md:grid-cols-2 lg:flex lg:flex-row lg:gap-8 items-start w-full">
          {/* Column 1: Ship Resources */}
          <div className="relative flex flex-col justify-start rounded-2xl text-left w-full lg:w-[330px] shrink-0">
            <div className="w-full">
              <div className="mb-6 flex items-center gap-3">
                <h3>Ship Resources</h3>
              </div>

              <ul className="grid grid-cols-1 gap-2">
                <li>
                  <SeventhButton
                    type="button"
                    onClick={(e) => {
                      (e.currentTarget as HTMLElement).blur();
                      window.open(
                        "https://en.wikipedia.org/wiki/Star_of_the_Seas",
                        "_blank",
                        "noopener,noreferrer",
                      );
                    }}
                    className="!w-full !justify-start"
                  >
                    <Globe className="h-4 w-4 shrink-0 text-purple-400" />
                    <span>WIKI</span>
                  </SeventhButton>
                </li>
                <li>
                  <SeventhButton
                    type="button"
                    onClick={(e) => {
                      (e.currentTarget as HTMLElement).blur();
                      window.open(
                        "https://www.royalcaribbean.com/cruise-ships/star-of-the-seas",
                        "_blank",
                        "noopener,noreferrer",
                      );
                    }}
                    className="!w-full !justify-start"
                  >
                    <Ship className="h-4 w-4 shrink-0" />
                    <span>ROYAL CARIBBEAN PAGE</span>
                  </SeventhButton>
                </li>
                <li>
                  <SeventhButton
                    type="button"
                    onClick={(e) => {
                      (e.currentTarget as HTMLElement).blur();
                      window.open(
                        "https://www.chicagomusiccruise.com/assets/staroftheseasdeckplanjan2026.jpg",
                        "_blank",
                        "noopener,noreferrer",
                      );
                    }}
                    className="!w-full !justify-start"
                  >
                    <Map className="h-4 w-4 shrink-0 text-purple-400" />
                    <span>DECK PLAN</span>
                  </SeventhButton>
                </li>
                <li>
                  <SeventhButton
                    type="button"
                    onClick={(e) => {
                      (e.currentTarget as HTMLElement).blur();
                      if (typeof window !== "undefined") {
                        window.dispatchEvent(
                          new CustomEvent("7h-open-cruise-video", {
                            detail: {
                              id: "vid-ship-star",
                              title: "Star of the Seas — Video of the Ship",
                              category: "Ship Tour",
                              url: "https://youtu.be/SOf67Ysk04U",
                              youtubeId: "SOf67Ysk04U",
                            },
                          }),
                        );
                      }
                    }}
                    className="!w-full !justify-start"
                  >
                    <Video className="h-4 w-4 shrink-0 text-purple-400" />
                    <span>VIDEO OF THE SHIP</span>
                  </SeventhButton>
                </li>
                <li>
                  <SeventhButton
                    type="button"
                    onClick={(e) => {
                      (e.currentTarget as HTMLElement).blur();
                      window.open(
                        "https://www.chicagomusiccruise.com/assets/star-of-the-seas_cruisecompass-basic.pdf",
                        "_blank",
                        "noopener,noreferrer",
                      );
                    }}
                    className="!w-full !justify-start"
                  >
                    <FileText className="h-4 w-4 shrink-0 text-purple-400" />
                    <span>PAST CRUISE COMPASS</span>
                  </SeventhButton>
                </li>
                <li>
                  <SeventhButton
                    type="button"
                    onClick={(e) => {
                      (e.currentTarget as HTMLElement).blur();
                      if (typeof window !== "undefined") {
                        window.dispatchEvent(
                          new CustomEvent("7h-open-cruise-video", {
                            detail: {
                              id: "vid-ship-icon-tour",
                              title: "Icon of the Seas — Ship Tour Video",
                              category: "Ship Tour",
                              url: "https://youtu.be/0LxUHSdFDtY",
                              youtubeId: "0LxUHSdFDtY",
                            },
                          }),
                        );
                      }
                    }}
                    className="!w-full !justify-start"
                  >
                    <Film className="h-4 w-4 shrink-0 text-purple-400" />
                    <span>SHIP TOUR VIDEO</span>
                  </SeventhButton>
                </li>
                <li>
                  <SeventhButton
                    type="button"
                    onClick={(e) => {
                      (e.currentTarget as HTMLElement).blur();
                      if (typeof window !== "undefined") {
                        window.dispatchEvent(
                          new CustomEvent("7h-open-cruise-video", {
                            detail: {
                              id: "vid-star-promo",
                              title: "Star of the Seas — Official Promo Video",
                              category: "Promo & Announcements",
                              url: "https://youtu.be/6xCQ4xE7L38",
                              youtubeId: "6xCQ4xE7L38",
                            },
                          }),
                        );
                      }
                    }}
                    className="!w-full !justify-start"
                  >
                    <Flame className="h-4 w-4 shrink-0 text-orange-400" />
                    <span>PROMO VIDEO</span>
                  </SeventhButton>
                </li>
                <li>
                  <SeventhButton
                    href="https://www.facebook.com/chicagomusiccruise/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-left"
                  >
                    <FacebookIcon className="h-4 w-4 shrink-0 text-blue-400" />
                    <span>Facebook</span>
                  </SeventhButton>
                </li>
                <li>
                  <SeventhButton
                    href="https://www.instagram.com/chicagomusiccruise"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-left"
                  >
                    <InstagramIcon className="h-4 w-4 shrink-0 text-pink-400" />
                    <span>Instagram</span>
                  </SeventhButton>
                </li>
              </ul>
            </div>
          </div>

          {/* Columns 2-4: Fluid Grid Container */}
          <div className="guidelines-fluid-grid min-w-0 flex-1 gap-6">
            {/* Column 2: Booking Policy */}
            <div className="relative  text-left border-t border-white/10 pt-6 md:border-t-0 md:pt-0">
              <div className="mb-2 flex items-center gap-3">
                <h3 className="uppercase">
                  {sanityContent?.cruiseInfo?.bookingPolicyTitle ||
                    "Booking Policy"}
                </h3>
              </div>
              <p className="mb-6 text-xs font-semibold uppercase tracking-wider text-purple-200/80">
                {sanityContent?.cruiseInfo?.bookingPolicyHeading ||
                  "Book through us to participate & lock in best rates"}
              </p>
              <p className="mb-6">
                {sanityContent?.cruiseInfo?.bookingPolicyBody || (
                  <>
                    To be part of our events, eat dinner together with the band
                    and fans, and for us to assist you, your reservation{" "}
                    <strong>must</strong> be placed under our official group
                    booking.
                  </>
                )}
              </p>
              <ul className="mb-6 pb-6 flex flex-col gap-6 border-b border-white/10">
                {sanityContent?.cruiseInfo?.bookingHighlights &&
                  sanityContent.cruiseInfo.bookingHighlights.length > 0 ? (
                  sanityContent.cruiseInfo.bookingHighlights.map(
                    (highlight: string) => (
                      <li
                        key={highlight}
                        className="flex items-start gap-2.5"
                      >
                        <ContentFeatureIcon />
                        <span>{highlight}</span>
                      </li>
                    ),
                  )
                ) : (
                  <>
                    <li className="flex items-start gap-2.5">
                      <ContentFeatureIcon />
                      <span>
                        Multiple booking options: Group Rate, Prevailing Rate, Sales
                        &amp; Promotions.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <ContentFeatureIcon />
                      <span>
                        We match rates &amp; re-roll your room if prices drop before
                        final payment!
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <ContentFeatureIcon />
                      <span>
                        <strong>ALL-INCLUSIVE:</strong> Prices include Cabin,
                        Gratuities, Taxes, and Port Fees (Double Occupancy).
                      </span>
                    </li>
                  </>
                )}
              </ul>
              <div className="flex flex-col gap-1.5 npm">
                <p>
                  <strong>Email:</strong>{" "}
                  <a
                    href={`mailto:${sanityContent?.cruiseInfo?.bookingEmail || "info@NTDVacations.com"}`}
                    className="a-btn"
                  >
                    {sanityContent?.cruiseInfo?.bookingEmail ||
                      "info@NTDVacations.com"}
                  </a>
                </p>
                <p>
                  <strong>Call Us:</strong>{" "}
                  <a
                    href={`tel:${(sanityContent?.cruiseInfo?.bookingPhone || "877-683-9753").replace(/[^0-9]/g, "")}`}
                    className="no-underline"
                  >
                    {sanityContent?.cruiseInfo?.bookingPhone ||
                      "(877) 683-9753 - opt 5"}
                  </a>
                </p>
                <p>
                  <strong>Deposit:</strong>{" "}
                  {sanityContent?.cruiseInfo?.depositInfo ||
                    "$250/person ($500/room)."}
                </p>
                <p>
                  <strong>Final Payment:</strong>{" "}
                  {activePriceYear === 2027
                    ? sanityContent?.cruiseInfo?.finalPayment2027 || "Oct 1, 2026"
                    : sanityContent?.cruiseInfo?.finalPayment2028 ||
                    "Oct 1, 2027"}
                  .
                </p>
              </div>
            </div>

            {/* Column 3: Cancellation Policy (and Passport Guidelines below 1700px) */}
            <div className="policy-col-cancel relative flex flex-col justify-start border-t border-white/10 pt-6 text-left sm:border-t-0 sm:pt-0">
              <div>
                <div className="mb-2 flex items-center gap-3">
                  <h3 className="uppercase">
                    {sanityContent?.cruiseInfo?.cancellationTitle ||
                      "Cancellation Policy"}
                  </h3>
                </div>
                <p className="mb-6 text-xs font-semibold uppercase tracking-wider text-purple-200/80">
                  {sanityContent?.cruiseInfo?.cancellationSubheading ||
                    "Refund terms before booking"}
                </p>
                <div>
                  <h4 className="pb-3 uppercase text-white">
                    Group Rate Rooms
                  </h4>
                  <ul className="list-disc flex flex-col gap-1.5 pl-4 text-purple-100/90">
                    {cancellationItems.map((item) => (
                      <li key={`${item.period}-${item.fee}`}>
                        {item.period}{" "}
                        {item.fee && (
                          <strong className="text-white">{item.fee}</strong>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Passport Guidelines (stacked under Cancellation Policy when < 1700px) */}
              <div className="passport-col-stacked mt-6 border-t border-white/10 pt-6">
                <div className="mb-2 flex items-center gap-3">
                  <h3 className="uppercase">
                    {sanityContent?.cruiseInfo?.passportTitle ||
                      "Passport Guidelines"}
                  </h3>
                </div>
                <p className="mb-6 text-xs font-semibold uppercase tracking-wider text-purple-200/80">
                  {sanityContent?.cruiseInfo?.passportSubheading ||
                    "Essential travel document guidelines"}
                </p>
                <div className="flex flex-col gap-4">
                  {sanityContent?.cruiseInfo?.passportBody ? (
                    <p>{sanityContent.cruiseInfo.passportBody}</p>
                  ) : (
                    <>
                      <p>
                        A physical passport book valid for 6 months post-cruise is highly recommended for all travelers.
                      </p>
                      <p>
                        For closed-loop U.S. sailings, a certified state birth
                        certificate accompanied by a government-issued photo ID is
                        legally acceptable.
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Column 4: Passport Guidelines (standalone 4th column at >= 1700px) */}
            <div className="passport-col-4 relative flex-col justify-start rounded-2xl border-t border-white/10 pt-6 text-left border-t-0 pt-0">
              <div className="mb-2 flex items-center gap-3">
                <h3 className="uppercase">
                  {sanityContent?.cruiseInfo?.passportTitle ||
                    "Passport Guidelines"}
                </h3>
              </div>
              <p className="mb-6 text-xs font-semibold uppercase tracking-wider text-purple-200/80">
                {sanityContent?.cruiseInfo?.passportSubheading ||
                  "Essential travel document guidelines"}
              </p>
              <div className="flex flex-col gap-4">
                {sanityContent?.cruiseInfo?.passportBody ? (
                  <p>{sanityContent.cruiseInfo.passportBody}</p>
                ) : (
                  <>
                    <p>
                      A physical passport book valid for 6 months post-cruise is highly recommended for all travelers.
                    </p>
                    <p>
                      For closed-loop U.S. sailings, a certified state birth
                      certificate accompanied by a government-issued photo ID is
                      legally acceptable.
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="flex flex-col gap-16">
          <div className="relative p-0 text-left">
            <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
              <div>
                <h3>
                  Limited Group Rate{" "}
                  <span className="accent-gradient-text">
                    Cabins ({activePriceYear})
                  </span>
                </h3>
              </div>
              {isAdmin && (
                <AddCmsButton
                  label="ADD / EDIT ROOMS IN SANITY CMS"
                  onClick={() => setIsAddRoomModalOpen(true)}
                />
              )}
            </div>

            <div
              key={`group-${activePriceYear}`}
              className="grid animate-[fade-in_0.35s_ease-out_both] grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {(
                ([...(sanityContent?.cruiseInfo?.cabins || []), ...addedCabins]
                  .length > 0
                  ? [
                    ...(sanityContent?.cruiseInfo?.cabins || []),
                    ...addedCabins,
                  ].flatMap((c: any) =>
                    String(c.year) === String(activePriceYear)
                      ? [
                        {
                          code: c.code,
                          title: c.title,
                          price: c.price,
                          status: c.status,
                          badge: c.badge,
                          image:
                            c.imagePath ||
                            c.image ||
                            "/images/cruise/q2-interior-plus.jpg",
                          inclusions: c.inclusions,
                          selectValue:
                            c.selectValue ||
                            `group_${(c.code || "room").toLowerCase()}`,
                        },
                      ]
                      : [],
                  )
                  : null) ||
                (activePriceYear === 2027
                  ? [
                    {
                      code: "Q2",
                      title: "Interior Plus",
                      price: "$1,683.27",
                      status: "soldout",
                      badge: "Group Rate Sold Out - Book Prevailing",
                      image: "/images/cruise/q2-interior-plus.jpg",
                      selectValue: "group_n5",
                    },
                    {
                      code: "N5",
                      title: "Ocean View",
                      price: "$1,883.27",
                      status: "warning",
                      badge: "1 Cabin Left!",
                      image: "/images/cruise/n5.jpg",
                      inclusions: "Gratuities Included",
                      selectValue: "group_n5",
                    },
                    {
                      code: "IF",
                      title: "Infinite Central Park",
                      price: "$2,033.27",
                      status: "warning",
                      badge: "2 Cabins Left!",
                      image: "/images/cruise/if.jpg",
                      inclusions: "Gratuities Included",
                      selectValue: "group_if",
                    },
                    {
                      code: "D4",
                      title: "Ocean View Balcony",
                      price: "$2,433.27",
                      status: "info",
                      badge: "10 Available",
                      image: "/images/cruise/d1-ocean-view-balcony.jpg",
                      inclusions: "Gratuities Included",
                      selectValue: "group_d4",
                    },
                    {
                      code: "D2",
                      title: "Ocean View Balcony",
                      price: "$2,483.27",
                      status: "info",
                      badge: "11 Available",
                      image: "/images/cruise/d1-ocean-view-balcony.jpg",
                      inclusions: "Gratuities Included",
                      selectValue: "group_d2",
                    },
                    {
                      code: "I1",
                      title: "Infinite Ocean View Balcony",
                      price: "$2,583.27",
                      status: "warning",
                      badge: "5 Cabins Left!",
                      image:
                        "/images/cruise/i1-infinite-ocean-view-balcony.jpg",
                      inclusions: "Gratuities Included",
                      selectValue: "group_i1",
                    },
                  ]
                  : [
                    {
                      code: "Q2",
                      title: "Interior Plus",
                      price: "$1,832.98",
                      status: "info",
                      badge: "Available",
                      image: "/images/cruise/q2-interior-plus.jpg",
                      inclusions: "Gratuities Included",
                      selectValue: "group_n5",
                    },
                    {
                      code: "IF",
                      title: "Infinite Central Park",
                      price: "$2,032.98",
                      status: "info",
                      badge: "Available",
                      image: "/images/cruise/if.jpg",
                      inclusions: "Gratuities Included",
                      selectValue: "group_if",
                    },
                    {
                      code: "N5",
                      title: "Ocean View",
                      price: "$2,162.98",
                      status: "info",
                      badge: "Available",
                      image: "/images/cruise/n5.jpg",
                      inclusions: "Gratuities Included",
                      selectValue: "group_n5",
                    },
                    {
                      code: "D4",
                      title: "Ocean View Balcony",
                      price: "$2,472.98",
                      status: "info",
                      badge: "Available",
                      image: "/images/cruise/d1-ocean-view-balcony.jpg",
                      inclusions: "Gratuities Included",
                      selectValue: "group_d4",
                    },
                    {
                      code: "D2",
                      title: "Ocean View Balcony",
                      price: "$2,492.98",
                      status: "info",
                      badge: "Available",
                      image: "/images/cruise/d1-ocean-view-balcony.jpg",
                      inclusions: "Gratuities Included",
                      selectValue: "group_d2",
                    },
                    {
                      code: "I1",
                      title: "Infinite Ocean View Balcony",
                      price: "$2,522.98",
                      status: "info",
                      badge: "Available",
                      image:
                        "/images/cruise/i1-infinite-ocean-view-balcony.jpg",
                      inclusions: "Gratuities Included",
                      selectValue: "group_i1",
                    },
                  ])
              ).map((room: any, idx: number) => (
                <div
                  key={(room.code || room.selectValue) + idx}
                  onClick={() => handleSelectCabin(room.selectValue)}
                  className="group flex h-full w-full cursor-pointer flex-col gap-4 border-0 text-left"
                >
                  {room.image && (
                    <div className="relative h-44 w-full overflow-hidden rounded-[var(--radius-box)] text-center">
                      <Image
                        width={200}
                        height={200}
                        unoptimized
                        src={room.image}
                        alt={room.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}

                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-left">
                      <span className="block">{room.code} Category</span>
                      {room.badge && (
                        <>
                          <span className="text-white/30" aria-hidden="true">•</span>
                          <span
                            className={
                              room.status === "soldout" || room.badge.toLowerCase().includes("sold out")
                                ? "text-xs font-medium text-rose-400"
                                : room.status === "warning" || room.badge.toLowerCase().includes("left")
                                  ? "text-xs font-medium text-amber-400"
                                  : "text-xs font-medium text-white/60"
                            }
                          >
                            {room.badge}
                          </span>
                        </>
                      )}
                    </div>
                    <h4 className="text-left">{room.title}</h4>
                  </div>

                  <div className="mt-auto flex flex-col gap-6 text-left">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-xl">{room.price}</span>
                        <span className="text-white/50">USD pp</span>
                      </div>
                      {room.inclusions ? (
                        <span className="flex items-center gap-1 text-purple-400">
                          <CheckMarkIcon className="h-3.5 w-3.5 shrink-0" />
                          <span>{room.inclusions}</span>
                        </span>
                      ) : (
                        <span className="inline-block h-5" aria-hidden="true" />
                      )}
                    </div>
                    <SeventhButton
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectCabin(room.selectValue);
                      }}
                      className="w-full"
                    >
                      SELECT &amp; BOOK CABIN
                    </SeventhButton>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>


      </section>

      {/* ── CRUISE RESERVATION & SIGNUP FORM SECTION ── */}
      <section
        id="signup"
        aria-labelledby="signup-heading"
        className="section relative"
      >
        <div className="site-container relative z-20">
          <div id="booking" />
          <div id="book-now" />
          <div id="payment-portal" />

          <div>
            <div className="mb-6 flex flex-col gap-4 text-left sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0 flex-1">
                <SectionHeader
                  id="signup-heading"
                  title={
                    <>
                      Reserve Your Cruise{" "}
                      <span className="accent-gradient-text">Stateroom</span>
                    </>
                  }
                  subtitle="Every booking requires a $500 deposit per room ($250 per person). Complete the form below to lock in your cabin rate."
                  icon={Ship}
                />
              </div>
              <div className="shrink-0 mb-4">
                <SeventhButton
                  type="button"
                  onClick={() => setIsPaymentDropdownOpen(!isPaymentDropdownOpen)}
                  isActive={isPaymentDropdownOpen}
                  icon={<CreditCard className="h-4 w-4 shrink-0" />}
                >
                  {isPaymentDropdownOpen
                    ? "Hide Payment Form"
                    : "Make A Payment On Existing Booking"}
                </SeventhButton>
              </div>
            </div>

            {PaymentPortalDropdownPanel && isPaymentDropdownOpen && (
              <div className="mb-8">
                <PaymentPortalDropdownPanel
                  isOpen={isPaymentDropdownOpen}
                  onClose={() => setIsPaymentDropdownOpen(false)}
                />
              </div>
            )}

            {signupStatus === "success" ? (
              <div className="animate-fade-in flex flex-col gap-4 rounded-2xl border border-emerald-500/40 bg-emerald-950/40 p-8 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-500/40 bg-emerald-500/20 text-2xl text-emerald-400">
                  <CheckCircle2 className="h-8 w-8 text-emerald-400" />
                </div>
                <h3>Reservation Submitted!</h3>
                <p className="mx-auto max-w-md">
                  Thank you,{" "}
                  <strong className="text-emerald-400">{formData.name}</strong>!
                  Your cruise booking request for cabin{" "}
                  <strong>
                    {formData.cabinPreference || "selected stateroom"}
                  </strong>{" "}
                  has been received by NTD Vacations concierge.
                </p>
                <p className="text-white/50">
                  A confirmation email has been dispatched to {formData.email}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSignup} className="flex flex-col gap-6 text-left">
                {formError && (
                  <div className="flex items-center gap-3 border border-red-500/50 bg-red-900/40 p-4 text-red-200">
                    <AlertTriangle className="h-5 w-5 shrink-0 text-red-400" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* ROOM CATEGORY SELECTION */}
                <div>
                  <label htmlFor="cabinPreference" className="block">
                    Room Category / Cabin Preference *
                  </label>
                  <GlowInput
                    id="cabinPreference"
                    type="text"
                    required
                    value={formData.cabinPreference || ""}
                    onChange={(e) =>
                      setFormData((prev: any) => ({
                        ...prev,
                        cabinPreference: e.target.value,
                      }))
                    }
                    placeholder="e.g. Ocean View Balcony (D4) or Suite"
                    aria-describedby="cabinPreference-help"
                    className="focus-ring w-full"
                  />
                  <HelperText id="cabinPreference-help">
                    Every booking needs a $500 deposit per room (or $250 per person)
                  </HelperText>
                </div>

                {/* GUEST 1 DETAILS & PAYMENT */}
                <div className="flex flex-col gap-6">
                  <div className="flex items-center justify-between border-b border-white/10 pb-6">
                    <h3>GUEST 1 (PRIMARY RESERVATION HOLDER)</h3>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label>Full Legal Name *</label>
                      <GlowInput
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) =>
                          setFormData((prev: any) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        placeholder="First &amp; Last Name (as on Passport/ID)"
                        className="focus-ring w-full"
                      />
                    </div>
                    <div>
                      <label>Email Address *</label>
                      <GlowInput
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData((prev: any) => ({
                            ...prev,
                            email: e.target.value,
                          }))
                        }
                        placeholder="your@email.com"
                        className="focus-ring w-full"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                    <div>
                      <label>Cell Phone *</label>
                      <GlowInput
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData((prev: any) => ({
                            ...prev,
                            phone: formatPhoneDisplay(e.target.value),
                          }))
                        }
                        placeholder="(555) 000-0000"
                        className="focus-ring w-full"
                      />
                    </div>
                    <div>
                      <label>Crown &amp; Anchor # (If Any)</label>
                      <GlowInput
                        type="text"
                        value={formData.crownAnchor1 || ""}
                        onChange={(e) =>
                          setFormData((prev: any) => ({
                            ...prev,
                            crownAnchor1: e.target.value,
                          }))
                        }
                        placeholder="Royal Caribbean Loyalty #"
                        className="focus-ring w-full"
                      />
                    </div>
                    <div>
                      <label>T-Shirt Size</label>
                      <CustomDropdown
                        value={formData.tshirtSize1 || "L"}
                        onChange={(val) =>
                          setFormData((prev: any) => ({
                            ...prev,
                            tshirtSize1: val,
                          }))
                        }
                        options={[
                          { value: "S", label: "Small (S)" },
                          { value: "M", label: "Medium (M)" },
                          { value: "L", label: "Large (L)" },
                          { value: "XL", label: "X-Large (XL)" },
                          { value: "2XL", label: "2X-Large (2XL)" },
                          { value: "3XL", label: "3X-Large (3XL)" },
                        ]}
                        chevronColor="#7448f2"
                      />
                    </div>
                  </div>

                  {/* GUEST 1 PAYMENT CARD */}
                  <div>
                    <CruiseCard1Section
                      formData={formData}
                      setFormData={setFormData}
                    />
                  </div>
                </div>

                {/* GUEST 2 DETAILS (OPTIONAL / TOGGLEABLE) */}
                <div>
                  <SectionHeader
                    as="h3"
                    title="GUEST 2 (IF NEEDED)"
                    subtitle="You do not need to fill out Guest 2 credit card info if you are a couple going together on one credit card."
                    action={
                      <SeventhButton
                        type="button"
                        onClick={() => toggleGuestActive(0, !guests[0]?.active)}
                        isActive={guests[0]?.active}
                      >
                        {guests[0]?.active ? "✓ Guest 2 Added" : "+ Add Guest 2"}
                      </SeventhButton>
                    }
                  />

                  {guests[0]?.active && (
                    <div className="animate-fade-in flex flex-col gap-4">
                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div>
                          <label>Guest 2 Full Legal Name</label>
                          <GlowInput
                            type="text"
                            value={guests[0].name}
                            onChange={(e) => updateGuest(0, "name", e.target.value)}
                            placeholder="Guest 2 First &amp; Last Name"
                            className="focus-ring w-full"
                          />
                        </div>
                        <div>
                          <label className="block">Guest 2 Email</label>
                          <GlowInput
                            type="email"
                            value={guests[0].email}
                            onChange={(e) => updateGuest(0, "email", e.target.value)}
                            placeholder="guest2@email.com"
                            className="focus-ring w-full"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                        <div>
                          <label>Guest 2 Phone</label>
                          <GlowInput
                            type="tel"
                            value={guests[0].phone}
                            onChange={(e) =>
                              updateGuest(0, "phone", formatPhoneDisplay(e.target.value))
                            }
                            placeholder="(555) 000-0000"
                            className="focus-ring w-full"
                          />
                        </div>
                        <div>
                          <label>
                            Guest 2 Crown &amp; Anchor #
                          </label>
                          <GlowInput
                            type="text"
                            value={guests[0].crownAnchor}
                            onChange={(e) =>
                              updateGuest(0, "crownAnchor", e.target.value)
                            }
                            placeholder="Loyalty #"
                            className="focus-ring w-full"
                          />
                        </div>
                        <div>
                          <label>Guest 2 T-Shirt Size</label>
                          <CustomDropdown
                            value={guests[0]?.tshirtSize || "L"}
                            onChange={(val) => updateGuest(0, "tshirtSize", val)}
                            options={[
                              { value: "S", label: "Small (S)" },
                              { value: "M", label: "Medium (M)" },
                              { value: "L", label: "Large (L)" },
                              { value: "XL", label: "X-Large (XL)" },
                              { value: "2XL", label: "2X-Large (2XL)" },
                              { value: "3XL", label: "3X-Large (3XL)" },
                            ]}
                            chevronColor="#7448f2"
                          />
                        </div>
                      </div>

                      {/* OPTIONAL SPLIT PAYMENT FOR GUEST 2 */}
                      <div className="pt-2">
                        <div className="mb-3 flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="splitPayment"
                            checked={formData.splitPayment}
                            onChange={(e) =>
                              setFormData((prev: any) => ({
                                ...prev,
                                splitPayment: e.target.checked,
                              }))
                            }
                            className="cursor-pointer rounded border-white/20 bg-black/50 text-purple-600 focus:ring-purple-500"
                          />
                          <label
                            htmlFor="splitPayment"
                            className="cursor-pointer text-purple-200"
                          >
                            Split deposit onto 2 separate credit cards?
                          </label>
                        </div>

                        {formData.splitPayment && (
                          <CruiseCard2Section
                            formData={formData}
                            setFormData={setFormData}
                          />
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* EXTRA / OPTIONS & NOTES */}
                <div className="flex flex-col gap-6">
                  <h3 className="border-b border-white/10 pb-3">
                    EXTRA &amp; SPECIAL REQUESTS
                  </h3>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <SegmentedCapsuleSwitch
                        label="Travel Insurance? (Yes / No)"
                        value={formData.insurance || "no"}
                        onChange={(val) =>
                          setFormData((prev: any) => ({
                            ...prev,
                            insurance: val,
                          }))
                        }
                        options={[
                          {
                            value: "no",
                            label: "NO, DECLINE",
                            icon: <X className="h-3.5 w-3.5 text-rose-400" />,
                          },
                          {
                            value: "yes",
                            label: "YES, SEND QUOTE",
                            icon: <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />,
                          },
                        ]}
                      />
                    </div>

                    <div>
                      <SegmentedCapsuleSwitch
                        label="Pre-Paid Gratuities? (Y/N?) *"
                        value={formData.prepaidGratuities || "yes"}
                        onChange={(val) =>
                          setFormData((prev: any) => ({
                            ...prev,
                            prepaidGratuities: val,
                          }))
                        }
                        options={[
                          {
                            value: "no",
                            label: "NO, ONBOARD",
                            icon: <X className="h-3.5 w-3.5 text-rose-400" />,
                          },
                          {
                            value: "yes",
                            label: "YES, PRE-PAY",
                            icon: <Check className="h-3.5 w-3.5 text-emerald-400" />,
                          },
                        ]}
                      />
                      <HelperText>Group rate rooms must have this</HelperText>
                    </div>
                  </div>

                  {/* NOTES & SIGNATURE COMPONENT */}
                  <CruiseNotesAndSignatureSection
                    formData={formData}
                    setFormData={setFormData}
                    signature={signature}
                    setSignature={setSignature}
                    signatureDate={signatureDate}
                  />
                  {/* SUBMIT BUTTON */}
                  <div className="text-left">
                    <SeventhButton
                      type="submit"
                      disabled={signupStatus === "submitting"}
                      className="w-full justify-center sm:w-auto"
                    >
                      {signupStatus === "submitting" ? (
                        <div className="flex items-center gap-2">
                          <Loader2 className="h-5 w-5 animate-spin" />
                          <span>SUBMITTING RESERVATION...</span>
                        </div>
                      ) : (
                        <span>SUBMIT RESERVATION &amp; BOOKING</span>
                      )}
                    </SeventhButton>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Cruise Support Team */}
      <section
        id="concierge"
        aria-labelledby="concierge-heading"
        className="section site-container relative z-20 scroll-mt-28"
      >
        <div className="mb-6 max-w-3xl text-left">
          <SectionHeader
            id="concierge-heading"
            title={
              <>
                Official Cruise Concierge &{" "}
                <span className="accent-gradient-text">Booking Team</span>
              </>
            }
            subtitle="Have questions about your booking, cabin options, group travel, or excursions? Our dedicated 7th Heaven Cruise concierge team is here to assist you every step of the way."
            align="left"
            divider={false}
          />
        </div>
        <div className="grid grid-cols-1 gap-6 text-center sm:grid-cols-2 lg:grid-cols-3">
          {(
            (sanityContent?.founders?.length
              ? sanityContent.founders
              : sanityContent?.contacts?.length
                ? sanityContent.contacts
                : null) || [
              {
                name: "RICHARD HOFHERR",
                role: "CEO / BOOKING / BANDS",
                desc: "Marketing / Media",
                phone: "(847) 551-5363",
                email: "info@NTDVacations.com",
              },
              {
                name: "MARY GRIVAS",
                role: "GROUP EXCURSIONS / GROUP HOTELS",
                desc: "Group Air / Charters / Shuttles",
                phone: "(877) 683-9753 - Ext 5",
                email: "Mary@NTDVacations.com",
              },
              {
                name: "ALAN MCRAE",
                role: "SCHEDULE",
                desc: "Activities / Logistics",
                phone: "(630) 842-9129",
                email: "alan@NTDVacations.com",
              },
            ]
          ).map((member: any) => {
            const nameStr = member.name || "Team Member";
            const roleStr = member.role || member.category || "Concierge";
            const descStr = member.desc || member.company || "";
            const phoneStr = member.phone || "";
            const emailStr = member.email || "";

            const photoSrc =
              nameStr.toLowerCase().includes("mary") ||
                nameStr.toLowerCase().includes("grivas")
                ? "/images/contact/mary-contact.png"
                : nameStr.toLowerCase().includes("alan") ||
                  nameStr.toLowerCase().includes("mcrae")
                  ? "/images/contact/alan-contact.png"
                  : "/images/contact/dickie-contact.png";

            return (
              <div
                key={nameStr + emailStr}
                className="flex flex-col items-center"
              >
                <div
                  className="relative flex w-full items-end justify-center overflow-hidden"
                  style={{
                    WebkitMaskImage:
                      "linear-gradient(to bottom, black 0%, black 55%, transparent 95%)",
                    maskImage:
                      "linear-gradient(to bottom, black 0%, black 55%, transparent 95%)",
                  }}
                >
                  <Image
                    width={408}
                    height={408}
                    unoptimized
                    src={photoSrc}
                    alt={nameStr}
                    className="h-full w-full object-contain object-bottom"
                    style={{
                      WebkitMaskImage:
                        "linear-gradient(to bottom, black 0%, black 55%, transparent 95%)",
                      maskImage:
                        "linear-gradient(to bottom, black 0%, black 55%, transparent 95%)",
                    }}
                  />
                </div>
                <h4>{nameStr}</h4>
                <div className="mt-2 flex w-full flex-col items-center gap-1">
                  <SectionBadge label={roleStr} isActive />
                  {descStr && <p className="mt-0.5">{descStr}</p>}
                </div>
                <div className="mt-3 flex w-full flex-col items-center gap-1.5">
                  {phoneStr && (
                    <a
                      href={`tel:${phoneStr.replace(/[^0-9]/g, "")}`}
                      className="transition-colors hover:text-white"
                    >
                      <span>{phoneStr}</span>
                    </a>
                  )}
                  {emailStr && (
                    <a href={`mailto:${emailStr}`} className="a-btn">
                      <span>{emailStr}</span>
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* FEATURED ARTISTS */}
      <section
        id="artists"
        aria-labelledby="artists-heading"
        className="section site-container"
      >
        <div className="mb-6 w-full max-w-3xl text-left">
          <SectionHeader
            id="artists-heading"
            title={
              <>
                Featured <span className="accent-gradient-text">Artists</span>
              </>
            }
            subtitle="Get ready for non-stop live music! Join 7th Heaven along with an extraordinary lineup of world-class performers and special guest bands across multiple stages throughout the voyage."
            divider={false}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {BANDS_DATA.map((band) => (
            <div
              key={band.name}
              className="group relative flex flex-col justify-between border-0"
            >
              {band.photo && (
                <div
                  className="relative flex w-full items-end justify-center overflow-hidden"
                  style={{
                    WebkitMaskImage:
                      "linear-gradient(to bottom, black 0%, black 55%, transparent 95%)",
                    maskImage:
                      "linear-gradient(to bottom, black 0%, black 55%, transparent 95%)",
                  }}
                >
                  <Image
                    width={400}
                    height={400}
                    unoptimized
                    src={band.photo}
                    alt={band.name}
                    className="h-full w-full object-contain object-bottom"
                    style={{
                      WebkitMaskImage:
                        "linear-gradient(to bottom, black 0%, black 55%, transparent 95%)",
                      maskImage:
                        "linear-gradient(to bottom, black 0%, black 55%, transparent 95%)",
                    }}
                  />
                </div>
              )}
              <div className="relative z-10 flex flex-col text-left">
                <h3>{band.name}</h3>
                {band.role && (
                  <div className="mt-2">
                    <SectionBadge label={band.role} />
                  </div>
                )}
                <p className="mt-2 line-clamp-2">{band.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── ADD ROOM MODAL PORTAL ── */}
      {mounted &&
        isAddRoomModalOpen &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex animate-[fade-in_0.2s_ease-out] items-center justify-center bg-black/80 p-4 backdrop-blur-md">
            <div
              data-lenis-prevent
              className="custom-scrollbar relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-purple-500/30 bg-[#0b0912] p-6 text-left sm:p-8"
            >
              <button
                type="button"
                onClick={() => setIsAddRoomModalOpen(false)}
                className="transition-colors absolute top-4 right-4 cursor-pointer rounded-full p-2 text-gray-400 hover:bg-white/10 hover:text-white"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center border border-purple-500/40 bg-purple-600/20 text-purple-400">
                  <Ship className="h-5 w-5" />
                </div>
                <div>
                  <h3>Add Stateroom to Sanity CMS</h3>
                  <p>
                    Create and publish a stateroom rate card directly to Sanity
                    CMS.
                  </p>
                </div>
              </div>

              {roomError && (
                <div className="mb-6 flex items-center gap-2 border border-red-500/50 bg-red-900/40 p-3 text-red-200">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
                  <span>{roomError}</span>
                </div>
              )}

              {roomSuccess && (
                <div className="mb-6 flex items-center gap-2 border border-emerald-500/50 bg-emerald-900/40 p-3 text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>Stateroom saved successfully to Sanity!</span>
                </div>
              )}

              <form onSubmit={handleSaveRoom} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <GlowInput
                      label="Stateroom Title *"
                      type="text"
                      required
                      value={roomForm.title}
                      onChange={(e) =>
                        setRoomForm((prev) => ({
                          ...prev,
                          title: e.target.value,
                        }))
                      }
                      placeholder="e.g. Ocean View Balcony"
                      wrapperClassName="w-full"
                    />
                  </div>

                  <div>
                    <GlowInput
                      label="Category Code *"
                      type="text"
                      required
                      value={roomForm.code}
                      onChange={(e) =>
                        setRoomForm((prev) => ({
                          ...prev,
                          code: e.target.value.toUpperCase(),
                        }))
                      }
                      placeholder="e.g. D4, N5, IF, GS"
                      wrapperClassName="w-full"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label className="block">
                      Cruise Year *
                    </label>
                    <GlowSelect
                      value={roomForm.year}
                      onChange={(e: any) =>
                        setRoomForm((prev) => ({
                          ...prev,
                          year: typeof e === "string" ? e : e.target.value,
                        }))
                      }
                      wrapperClassName="w-full"
                    >
                      <option value="2027">2027 (Star of the Seas)</option>
                      <option value="2028">2028 (Legend of the Seas)</option>
                    </GlowSelect>
                  </div>

                  <ModalInputField
                    label="Price Per Person (USD) *"
                    value={roomForm.price}
                    onChange={(val) =>
                      setRoomForm((prev) => ({ ...prev, price: val }))
                    }
                    placeholder="e.g. $2,433.27"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <ModalInputField
                    label="Availability Badge Text"
                    value={roomForm.badge}
                    onChange={(val) =>
                      setRoomForm((prev) => ({ ...prev, badge: val }))
                    }
                    placeholder="e.g. 5 Cabins Left! or Available"
                  />

                  <div>
                    <label className="block">
                      Badge Status Color
                    </label>
                    <GlowSelect
                      value={roomForm.status}
                      onChange={(e: any) =>
                        setRoomForm((prev) => ({
                          ...prev,
                          status: typeof e === "string" ? e : e.target.value,
                        }))
                      }
                      wrapperClassName="w-full"
                    >
                      <option value="info">Info / Cyan (Available)</option>
                      <option value="warning">
                        Warning / Amber (Few Left)
                      </option>
                      <option value="soldout">Sold Out / Red</option>
                    </GlowSelect>
                  </div>
                </div>

                <ModalInputField
                  label="Inclusions &amp; Perks"
                  value={roomForm.inclusions}
                  onChange={(val) =>
                    setRoomForm((prev) => ({ ...prev, inclusions: val }))
                  }
                  placeholder="e.g. Gratuities Included"
                />

                <ModalInputField
                  label="Image Path / URL"
                  value={roomForm.imagePath}
                  onChange={(val) =>
                    setRoomForm((prev) => ({ ...prev, imagePath: val }))
                  }
                  placeholder="e.g. /images/cruise/d1-ocean-view-balcony.jpg"
                />

                <RoomModalFooterButtons
                  isSaving={isSavingRoom}
                  onCancel={() => setIsAddRoomModalOpen(false)}
                />
              </form>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

const CruiseCabinsPricingSection = React.memo(
  CruiseCabinsPricingSectionComponent,
);
export default CruiseCabinsPricingSection;

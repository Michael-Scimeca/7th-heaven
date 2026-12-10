"use client";

import React, { useState } from "react";
import {
  Heading,
  Accent,
  Script,
  Tag,
  Button,
  ButtonLink,
  TextField,
  TextArea,
  Select,
  Checkbox,
  Radio,
  Nav,
  MobileDrawer,
  Card,
  Frame,
  Footer,
  type NavItem,
} from "@/components/grunge/ui";
import "@/components/grunge/ui/grunge-ui.css";

const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "#", current: true },
  {
    label: "Shows",
    children: [
      { label: "Tour dates", href: "#", description: "Every date this year" },
      { label: "Past shows", href: "#", description: "Archive and photos" },
      { label: "Book the band", href: "#", description: "Private & corporate" },
    ],
  },
  {
    label: "Music",
    children: [
      { label: "Releases", href: "#" },
      { label: "Setlists", href: "#" },
    ],
  },
  { label: "Merch", href: "#" },
  { label: "Contact", href: "#" },
];

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-mono text-[11px] font-bold tracking-[0.25em] text-[#FFE11A] uppercase">
        {title}
      </h3>
      {children}
    </div>
  );
}

function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`border border-white/10 bg-[#0B0912] p-6 md:p-8 ${className ?? ""}`}>{children}</div>
  );
}

export default function GrungeUISection() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [plan, setPlan] = useState("ga");

  return (
    <section
      aria-labelledby="ds-grunge-ui-heading"
      className="flex flex-col gap-10 border-t border-white/10 pt-12"
    >
      <div className="flex flex-col gap-4">
        <h2 id="ds-grunge-ui-heading" className="text-[#FFE11A]">
          10 · UI System (Headlines · Nav · Forms · Cards)
        </h2>
        <p className="max-w-3xl text-[#F6F3FC]/80">
          The production component set in the grunge direction, drawn from the reference clips:
          torn frame borders, tag pills, brush-swipe nav underlines, two-tone distressed headlines
          and 0px-sharp controls. Everything uses the six palette tokens and the five existing
          fonts — no new typefaces.
        </p>
        <p className="max-w-3xl font-mono text-xs text-[#9B7DFF]">
          <span className="text-[#F6F3FC]/70">@/components/grunge/ui</span>
        </p>
      </div>

      {/* ---------- HEADINGS ---------- */}
      <Block title="Headline scale">
        <Panel>
          <div className="flex flex-col gap-7">
            <Heading level={1} size={1} eyebrow="Eyebrow · Tour 2026">
              Seventh <Accent>Heaven</Accent>
            </Heading>
            <Heading level={2} size={2} variant="outline">
              Outlined display
            </Heading>
            <Heading level={2} size={2} variant="mixed">
              Bring your ideas to life
            </Heading>
            <Heading level={3} size={3}>
              Section heading <Script>with a script accent</Script>
            </Heading>
            <Heading level={4} size={4}>
              Card and block heading
            </Heading>
            <Heading level={5} size={5}>
              Small heading
            </Heading>
            <Heading level={6} size={6}>
              Label heading / overline
            </Heading>
          </div>
        </Panel>
      </Block>

      {/* ---------- TAGS ---------- */}
      <Block title="Tags & labels">
        <Panel>
          <div className="flex flex-wrap items-center gap-3">
            <Tag>Hip hop</Tag>
            <Tag tone="gold">Join us</Tag>
            <Tag tone="violet">New</Tag>
            <Tag tone="outline">Funk</Tag>
            <Tag tone="gold" tilt>
              Sold out
            </Tag>
          </div>
        </Panel>
      </Block>

      {/* ---------- BUTTONS ---------- */}
      <Block title="Buttons">
        <Panel>
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-4">
              <Button variant="primary">Get tickets</Button>
              <Button variant="secondary">Listen now</Button>
              <Button variant="ghost">Read more</Button>
              <ButtonLink href="#" variant="link">
                All tour dates →
              </ButtonLink>
              <Button variant="primary" disabled>
                Sold out
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Button variant="primary" size="sm">
                Small
              </Button>
              <Button variant="primary">Medium</Button>
              <Button variant="primary" size="lg">
                Large
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-8 pt-2">
              <Button variant="paint" paintColor="#FFE11A" paintVariant={1}>
                Painted CTA
              </Button>
              <Button variant="paint" paintColor="#5B2EE6" paintVariant={0} style={{ color: "#F6F3FC" }}>
                Painted violet
              </Button>
            </div>
          </div>
        </Panel>
      </Block>

      {/* ---------- NAV ---------- */}
      <Block title="Navigation & dropdowns">
        <Panel className="overflow-visible">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <Nav items={NAV_ITEMS} />
            <Button variant="ghost" size="sm" onClick={() => setDrawerOpen(true)}>
              Open mobile drawer
            </Button>
          </div>
          <p
            className="mt-6 font-mono text-[#9B7DFF] uppercase"
            style={{ fontSize: "10px", letterSpacing: "0.12em", lineHeight: 1.4 }}
          >
            Hover or focus an item with a caret · Escape or an outside click closes it
          </p>
        </Panel>
        <MobileDrawer items={NAV_ITEMS} open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      </Block>

      {/* ---------- FORMS ---------- */}
      <Block title="Forms & inputs">
        <Panel>
          <div className="grid gap-6 md:grid-cols-2">
            <TextField label="Full name" placeholder="Jane Doe" required />
            <TextField
              label="Email"
              type="email"
              placeholder="jane@example.com"
              help="We only use this for ticket confirmations."
            />
            <Select
              label="Show"
              placeholder="Pick a date"
              options={[
                { value: "jun-14", label: "14 June · Chicago" },
                { value: "jun-21", label: "21 June · Milwaukee" },
                { value: "jul-04", label: "4 July · Madison" },
              ]}
            />
            <TextField label="Guests" type="number" defaultValue={2} min={1} max={10} />
            <TextField
              label="Promo code"
              defaultValue="7HEAVEN"
              error="That code has expired."
            />
            <TextField label="Disabled field" placeholder="Unavailable" disabled />
            <div className="md:col-span-2">
              <TextArea label="Message" placeholder="Anything we should know?" />
            </div>
            <div className="flex flex-col gap-3">
              <span className="shu-label">Ticket type</span>
              <Radio name="plan" label="General admission" checked={plan === "ga"} onChange={() => setPlan("ga")} />
              <Radio name="plan" label="VIP + soundcheck" checked={plan === "vip"} onChange={() => setPlan("vip")} />
            </div>
            <div className="flex flex-col gap-3">
              <span className="shu-label">Extras</span>
              <Checkbox label="Add a tour shirt" defaultChecked />
              <Checkbox label="Email me about new dates" />
              <Checkbox label="Unavailable option" disabled />
            </div>
            <div className="flex items-end gap-4 md:col-span-2">
              <Button variant="primary">Submit</Button>
              <Button variant="ghost">Cancel</Button>
            </div>
          </div>
        </Panel>
      </Block>

      {/* ---------- CARDS ---------- */}
      <Block title="Cards">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card
            image="/images/hero/band-performance.webp"
            imageAlt="7th Heaven on stage"
            meta="14 June · Chicago"
            title="Metro, Chicago"
            text="Doors at 7, on at 9. The full catalogue plus three new ones."
            tags={["Live", "All ages"]}
            footer={<Button variant="primary" size="sm">Get tickets</Button>}
          />
          <Card
            image="/images/hero/band-performance.webp"
            imageAlt="7th Heaven on stage"
            meta="New release"
            title="Side B"
            text="Eight tracks cut live to tape over two nights."
            tags={["Album"]}
          />
          <Card
            meta="Journal"
            title="What a 40-year setlist looks like"
            text="How we pick three hours of songs out of seven hundred."
            tags={["Behind the scenes"]}
            footer={<ButtonLink href="#" variant="link">Read →</ButtonLink>}
          />
        </div>
      </Block>

      {/* ---------- FRAME + FOOTER ---------- */}
      <Block title="Torn section frame">
        <Frame color="#0B0912" background="#F6F3FC" variant={2} className="text-[#0B0912]">
          <div className="py-6">
            <Heading level={3} size={3} className="!text-[#0B0912]">
              A paper section, ripped top and bottom
            </Heading>
            <p className="mt-3 max-w-2xl font-body text-sm text-[#0B0912]/75">
              Frame takes the surrounding colour and tears it away, so a light block can sit inside
              the dark page without a hard edge.
            </p>
          </div>
        </Frame>
      </Block>

      <Block title="Footer">
        <Panel>
          <Footer
            columns={[
              {
                title: "Shows",
                links: [
                  { label: "Tour dates", href: "#" },
                  { label: "Book the band", href: "#" },
                  { label: "Past shows", href: "#" },
                ],
              },
              {
                title: "Music",
                links: [
                  { label: "Releases", href: "#" },
                  { label: "Setlists", href: "#" },
                ],
              },
              {
                title: "More",
                links: [
                  { label: "Merch", href: "#" },
                  { label: "Fan media", href: "#" },
                  { label: "Contact", href: "#" },
                ],
              },
            ]}
            note="© 2026 7th Heaven"
            social={[
              { label: "Instagram", href: "#" },
              { label: "YouTube", href: "#" },
              { label: "Spotify", href: "#" },
            ]}
          />
        </Panel>
      </Block>
    </section>
  );
}

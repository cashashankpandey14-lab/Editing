import React, { useState, useEffect, useRef } from "react";
import * as db from "./db.js";
import {
  Search, ShoppingBag, Home, LayoutGrid, Package, User, X, Plus, Minus,
  Star, ChevronLeft, ChevronRight, MapPin, BadgeCheck, Truck, Store,
  Heart, Zap, Trash2, RefreshCw, ArrowRight, Check, Sparkles, Globe,
  ShieldCheck, Ship, Plane, Mail, Lock, Building2, Phone, ChevronRight as CR,
  FileText, AlertTriangle, Scale, ExternalLink, Landmark,
} from "lucide-react";

/* ===============================================================
   LUNEXIM — luminous cross-border trade marketplace
   Importers & exporters register, browse, review, and order.
   Persists via artifact storage with in-memory fallback.
=================================================================*/

const CATS = [
  { id: "Agriculture & Food", short: "Food & Agri", emoji: "🥭", g: ["#4F7E63", "#33604A"] },
  { id: "Textiles & Apparel", short: "Textiles", emoji: "🧵", g: ["#6E5E92", "#4C3F70"] },
  { id: "Machinery & Parts", short: "Machinery", emoji: "⚙️", g: ["#54708E", "#36506C"] },
  { id: "Electronics", short: "Electronics", emoji: "💡", g: ["#4A769F", "#2C547B"] },
  { id: "Chemicals & Plastics", short: "Chemicals", emoji: "🧪", g: ["#46807F", "#2F6364"] },
  { id: "Metals & Minerals", short: "Metals", emoji: "🪨", g: ["#8A6E4B", "#5F4A30"] },
  { id: "Furniture & Wood", short: "Furniture", emoji: "🪑", g: ["#8A6A49", "#5E462E"] },
  { id: "Health & Beauty", short: "Beauty", emoji: "🧴", g: ["#9A6473", "#704552"] },
];
const catInfo = (id) => CATS.find((c) => c.id === id) || CATS[0];
const cg = (id) => { const c = catInfo(id); return `linear-gradient(135deg,${c.g[0]},${c.g[1]})`; };

const COUNTRIES = [
  ["IN", "India", "🇮🇳"], ["CN", "China", "🇨🇳"], ["DE", "Germany", "🇩🇪"],
  ["US", "United States", "🇺🇸"], ["VN", "Vietnam", "🇻🇳"], ["IT", "Italy", "🇮🇹"],
  ["TR", "Türkiye", "🇹🇷"], ["KE", "Kenya", "🇰🇪"], ["AE", "UAE", "🇦🇪"],
  ["BR", "Brazil", "🇧🇷"], ["TH", "Thailand", "🇹🇭"], ["NL", "Netherlands", "🇳🇱"],
  ["ID", "Indonesia", "🇮🇩"], ["JP", "Japan", "🇯🇵"], ["GB", "United Kingdom", "🇬🇧"],
];
const flag = (c) => (COUNTRIES.find((x) => x[0] === c) || [, , "🏳️"])[2];
const cName = (c) => (COUNTRIES.find((x) => x[0] === c) || [, c])[1];
const SYM = { USD: "$", EUR: "€", INR: "₹", CNY: "¥", AED: "د.إ" };
const fmt = (n) => Number(n).toLocaleString("en-US");

const SEED = [
  { product: "Alphonso Mango Pulp · Aseptic 215kg Drum", category: "Agriculture & Food", emoji: "🥭", price: 1850, mrp: 2400, currency: "USD", unit: "MT", moq: 18, origin: "IN", company: "Konkan Foods", rating: 4.6, reviews: 1240, assured: true, incoterm: "FOB", desc: "Single-origin Ratnagiri Alphonso, 24° brix, aseptic-packed in food-grade drums. 20ft container ready, lead time 12 days, FSSAI + HACCP certified." },
  { product: "Cotton Single Jersey Knit · 180 GSM", category: "Textiles & Apparel", emoji: "🧵", price: 4.2, mrp: 6.5, currency: "USD", unit: "kg", moq: 2000, origin: "VN", company: "Mekong Textile", rating: 4.4, reviews: 860, assured: true, incoterm: "CIF", desc: "Reactive-dyed combed cotton, OEKO-TEX certified. Custom shades from 500kg per color, 18-day production." },
  { product: "CNC Water-Cooled Spindle Motor · 2.2kW", category: "Machinery & Parts", emoji: "⚙️", price: 142, mrp: 210, currency: "USD", unit: "unit", moq: 50, origin: "CN", company: "Shenzhen Axis", rating: 4.2, reviews: 430, assured: false, incoterm: "FOB", desc: "ER20 collet, 24,000 rpm, CE marked. OEM branding available. 12-month warranty." },
  { product: "Cold-Pressed Extra Virgin Avocado Oil", category: "Agriculture & Food", emoji: "🥑", price: 6.8, mrp: 9.2, currency: "USD", unit: "L", moq: 5000, origin: "KE", company: "Rift Valley Naturals", rating: 4.7, reviews: 2010, assured: true, incoterm: "FOB", desc: "Hass cultivar, food + cosmetic grade. Bulk IBC totes or private-label retail bottling." },
  { product: "Bianco Carrara Marble Slab · 20mm Polished", category: "Metals & Minerals", emoji: "🪨", price: 58, mrp: 88, currency: "EUR", unit: "m²", moq: 200, origin: "IT", company: "Apuane Stone", rating: 4.5, reviews: 312, assured: true, incoterm: "EXW", desc: "Bookmatched bundles, polished finish, ex-works Massa-Carrara. Crating included." },
  { product: "Recycled rPET Clear Flakes · Bottle Grade", category: "Chemicals & Plastics", emoji: "🧪", price: 920, mrp: 1300, currency: "USD", unit: "MT", moq: 20, origin: "TR", company: "Anadolu Polymer", rating: 4.1, reviews: 198, assured: false, incoterm: "CIF", desc: "Hot-washed, <50 ppm PVC, food-contact eligible documentation, IV 0.72–0.80." },
  { product: "Solar LED Street Light · 120W IP66", category: "Electronics", emoji: "💡", price: 78, mrp: 130, currency: "USD", unit: "unit", moq: 100, origin: "CN", company: "BrightGrid Energy", rating: 4.3, reviews: 1520, assured: true, incoterm: "FOB", desc: "LiFePO4 battery, dusk-to-dawn sensor, 3-year warranty. CE / RoHS / IP66." },
  { product: "Solid Acacia Live-Edge Dining Table", category: "Furniture & Wood", emoji: "🪑", price: 165, mrp: 260, currency: "USD", unit: "unit", moq: 30, origin: "ID", company: "Java Woodworks", rating: 4.6, reviews: 540, assured: true, incoterm: "FOB", desc: "Kiln-dried acacia, matte PU finish, flat-pack steel legs. FSC available." },
  { product: "Argan Oil Hair Serum · Private Label 100ml", category: "Health & Beauty", emoji: "🧴", price: 2.3, mrp: 4.0, currency: "USD", unit: "unit", moq: 3000, origin: "AE", company: "Oasis Cosmetics", rating: 4.5, reviews: 980, assured: true, incoterm: "CIF", desc: "Custom branding, GMP facility, 18-month shelf life, full regulatory dossier." },
  { product: "Basmati Rice 1121 Steam · 25kg PP Bag", category: "Agriculture & Food", emoji: "🌾", price: 1.35, mrp: 1.9, currency: "USD", unit: "kg", moq: 25000, origin: "IN", company: "Punjab Agro Exports", rating: 4.4, reviews: 3120, assured: true, incoterm: "FOB", desc: "Avg grain 8.35mm, sortex clean, 2% broken max, aged 12 months." },
  { product: "Borosilicate Lab Glassware Set", category: "Electronics", emoji: "🔬", price: 14, mrp: 22, currency: "USD", unit: "set", moq: 500, origin: "DE", company: "Rhein Glasstech", rating: 4.8, reviews: 410, assured: true, incoterm: "EXW", desc: "3.3 borosilicate, autoclavable, ISO 4796. Custom graduations available." },
  { product: "Genuine Leather Tote · Vegetable Tanned", category: "Textiles & Apparel", emoji: "👜", price: 28, mrp: 49, currency: "USD", unit: "unit", moq: 200, origin: "IT", company: "Firenze Pelle", rating: 4.7, reviews: 720, assured: true, incoterm: "CIF", desc: "Full-grain, veg-tanned, hand-stitched. Debossed logo, dust bag included." },
];

const BANNERS = [
  { t: "Source the world,", t2: "luminously.", s: "Verified suppliers across 40+ countries — up to 40% off this week.", emoji: "🌙" },
  { t: "Factory-direct", t2: "machinery.", s: "OEM-ready, CE-certified, low MOQ. Ship in days, not months.", emoji: "⚙️" },
  { t: "Farm to port,", t2: "in one click.", s: "Container-load food & agri at live FOB prices.", emoji: "🥭" },
];

const REVIEW_POOL = [
  { n: "Amelia R.", c: "GB", t: "Samples matched the spec exactly. Documentation was complete and shipment cleared customs without a hitch.", r: 5 },
  { n: "Daniel K.", c: "DE", t: "Reliable supplier, good communication. Lead time was a few days longer than quoted but quality is solid.", r: 4 },
  { n: "Priya S.", c: "IN", t: "Third repeat order. Consistent quality, fair FOB pricing, responsive on WhatsApp.", r: 5 },
  { n: "Carlos M.", c: "BR", t: "Packaging held up well over a long sea route. Would order again for our retail line.", r: 4 },
  { n: "Yuki T.", c: "JP", t: "Strict QC on our side and this passed. Certificates were genuine and verifiable.", r: 5 },
  { n: "Omar A.", c: "AE", t: "Decent product for the price. Minor variance between batches — ask for a pre-shipment sample.", r: 3 },
];
const reviewsFor = (l) => {
  const seed = l.id.charCodeAt(0) + l.product.length;
  const k = 3 + (seed % 3);
  return Array.from({ length: k }, (_, i) => REVIEW_POOL[(seed + i * 2) % REVIEW_POOL.length]);
};

/* ---------------- trade compliance engine (illustrative) ----------------
   NOTE: representative, common-case guidance — NOT authoritative legal data.
   Structured so real, maintained rulesets can be plugged in later.        */
const EU = new Set(["DE", "IT", "NL"]);
const BASE_IMPORT_DOCS = [
  "Commercial invoice", "Packing list", "Bill of lading / Air waybill",
  "Certificate of origin", "Import customs declaration",
];
const CAT_RULES = {
  "Agriculture & Food": {
    docs: ["Phytosanitary / health certificate", "Certificate of analysis (COA)", "Fumigation cert (ISPM-15 wood packaging)"],
    flags: ["Sanitary & phytosanitary (SPS) inspection likely", "Import permit may be required for plant/animal-origin goods", "Must meet destination pesticide-residue (MRL) & additive limits", "Labelling in destination language often required"],
    duty: "Often 0–30%; staples may be lower under trade agreements",
  },
  "Textiles & Apparel": {
    docs: ["Fibre-content / composition declaration", "Care-labelling per destination rules"],
    flags: ["Country-of-origin labelling enforced", "Flammability or chemical limits (e.g. azo dyes) may apply", "Quotas can apply on specific corridors"],
    duty: "Typically 5–20%",
  },
  "Machinery & Parts": {
    docs: ["Declaration of conformity (e.g. CE for EU/UK)", "Test reports / type approval"],
    flags: ["Safety & EMC conformity marking may be mandatory", "Dual-use export controls can apply to certain machinery"],
    duty: "Typically 0–10%",
  },
  "Electronics": {
    docs: ["Conformity marking docs (CE / FCC / RoHS as applicable)", "Radio (RED) / battery declarations"],
    flags: ["EMC, electrical-safety & radio approvals may be required", "RoHS hazardous-substance limits apply", "Lithium batteries: UN38.3 + dangerous-goods rules"],
    duty: "Typically 0–10%",
  },
  "Chemicals & Plastics": {
    docs: ["Safety Data Sheet (SDS/MSDS)", "Certificate of analysis", "Dangerous-goods declaration (if hazardous)"],
    flags: ["May require chemical registration (e.g. REACH / TSCA-type)", "Hazardous goods: IMDG/IATA packing & labelling", "Some substances restricted or licensed"],
    duty: "Typically 0–6.5%",
  },
  "Metals & Minerals": {
    docs: ["Mill test certificate", "Certificate of origin (anti-dumping relevant)"],
    flags: ["Anti-dumping / countervailing duties may apply", "Some ores face export restrictions in the origin country"],
    duty: "Varies; watch for trade-remedy measures",
  },
  "Furniture & Wood": {
    docs: ["Fumigation / ISPM-15 certificate", "Legal-harvest / FSC documentation"],
    flags: ["Timber-legality rules (e.g. EUDR / Lacey-type) may apply", "Wood packaging must be ISPM-15 treated"],
    duty: "Typically 0–10%",
  },
  "Health & Beauty": {
    docs: ["Free-sale certificate", "Ingredient list & GMP documentation", "Product registration / notification"],
    flags: ["Cosmetic/health product registration often required", "Ingredient restrictions & labelling rules apply", "May need destination regulator approval"],
    duty: "Typically 0–10%",
  },
};
const DEST_INFO = {
  US: { authority: "U.S. Customs and Border Protection (CBP)", portal: "cbp.gov", tariff: "USITC Harmonized Tariff Schedule (hts.usitc.gov)" },
  GB: { authority: "HM Revenue & Customs (HMRC)", portal: "gov.uk/trade-tariff", tariff: "UK Integrated Online Tariff" },
  IN: { authority: "Central Board of Indirect Taxes & Customs (CBIC) + DGFT", portal: "icegate.gov.in", tariff: "Indian Customs Tariff / ICEGATE" },
  CN: { authority: "General Administration of Customs of China (GACC)", portal: "customs.gov.cn", tariff: "China Customs import tariff" },
  JP: { authority: "Japan Customs", portal: "customs.go.jp", tariff: "Japan Customs Tariff Schedule" },
  AE: { authority: "UAE Federal Customs Authority", portal: "fca.gov.ae", tariff: "GCC unified customs tariff" },
  BR: { authority: "Receita Federal (Siscomex)", portal: "gov.br/siscomex", tariff: "Mercosur Common External Tariff (TEC)" },
  VN: { authority: "General Department of Vietnam Customs", portal: "customs.gov.vn", tariff: "Vietnam import tariff" },
  TR: { authority: "Türkiye Ministry of Trade — Customs", portal: "ticaret.gov.tr", tariff: "Turkish Customs Tariff" },
  KE: { authority: "Kenya Revenue Authority — Customs", portal: "kra.go.ke", tariff: "EAC Common External Tariff" },
  TH: { authority: "Thai Customs Department", portal: "customs.go.th", tariff: "Thailand Customs Tariff" },
  ID: { authority: "Directorate General of Customs & Excise (Bea Cukai)", portal: "insw.go.id", tariff: "Indonesia INSW / BTKI" },
};
const destInfo = (c) => DEST_INFO[c] || (EU.has(c)
  ? { authority: `${cName(c)} customs (EU customs union)`, portal: "taxation-customs.ec.europa.eu", tariff: "EU TARIC database" }
  : { authority: `${cName(c)} national customs authority`, portal: "", tariff: "destination customs tariff schedule" });
const EXPORT_INFO = {
  US: "File Electronic Export Information (EEI) via AES/ACE; an EIN is required.",
  GB: "A GB EORI number is required; lodge an export declaration.",
  IN: "Importer-Exporter Code (IEC) from DGFT required; file the shipping bill on ICEGATE.",
  CN: "Register with China Customs; file an export declaration.",
  JP: "Lodge an export declaration with Japan Customs (NACCS).",
  AE: "A customs client/importer code is required; declare with the customs authority.",
  BR: "RADAR/Siscomex registration required; export via Siscomex.",
  VN: "Customs enterprise registration; declare via VNACCS/VCIS.",
  TR: "Membership of the relevant exporters' association; lodge a customs declaration.",
  KE: "KRA PIN and customs registration; declare via iCMS.",
  TH: "Paperless-customs registration; file an export declaration.",
  ID: "Customs identification number (NIK) and registration via INSW.",
};
const exportNote = (c) => EXPORT_INFO[c] || (EU.has(c)
  ? "An EU EORI number is required; lodge an export declaration."
  : "Register with the national customs authority and lodge an export declaration.");

function ComplianceReport({ items, dest }) {
  const cats = [...new Set(items.map((i) => i.category))];
  const origins = [...new Set(items.map((i) => i.origin))];
  const di = destInfo(dest);
  const docs = [...new Set([...BASE_IMPORT_DOCS, ...cats.flatMap((c) => CAT_RULES[c]?.docs || [])])];
  const flags = [...new Set(cats.flatMap((c) => CAT_RULES[c]?.flags || []))];
  const [done, setDone] = useState([]);
  const toggle = (x) => setDone(done.includes(x) ? done.filter((y) => y !== x) : [...done, x]);
  const pct = docs.length ? Math.round((done.length / docs.length) * 100) : 0;
  const link = (p) => p
    ? <a href={"https://" + p} target="_blank" rel="noreferrer" style={{ color: "#1F6FB2" }}>{p} <ExternalLink size={11} style={{ verticalAlign: -1 }} /></a>
    : <span style={{ color: "#51607A" }}>national customs portal</span>;
  const ttl = (icon, txt, right) => (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
      <b style={{ fontFamily: "Sora", fontSize: 15, display: "flex", alignItems: "center", gap: 9 }}>{icon}{txt}</b>{right}
    </div>
  );
  return (
    <div>
      <div style={{ display: "flex", gap: 11, padding: "13px 15px", borderRadius: 14, background: "rgba(251,191,36,.1)", border: "1px solid rgba(251,191,36,.32)", marginBottom: 18 }}>
        <AlertTriangle size={18} color="#C28A12" style={{ flex: "none", marginTop: 1 }} />
        <div style={{ fontSize: 12.5, color: "#8A6A18", lineHeight: 1.55 }}>
          <b style={{ color: "#C28A12" }}>Guidance only — not legal advice.</b> This is an illustrative, common-case checklist that may be incomplete or out of date. Always confirm with the destination's customs authority and a licensed customs broker before contracting or shipping.
        </div>
      </div>

      <div className="lx-glass" style={{ padding: 18, marginBottom: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <Landmark size={18} color="#1F6FB2" /><b style={{ fontFamily: "Sora", fontSize: 15 }}>Destination · {flag(dest)} {cName(dest)}</b>
        </div>
        <div className="lx-hl"><b>Customs authority</b><span>{di.authority}</span></div>
        <div className="lx-hl"><b>Tariff lookup</b><span>{di.tariff}</span></div>
        <div className="lx-hl" style={{ borderBottom: "none" }}><b>Official portal</b><span>{link(di.portal)}</span></div>
      </div>

      <div className="lx-glass" style={{ padding: 18, marginBottom: 14 }}>
        {ttl(<FileText size={17} color="#1F6FB2" />, "Required documents", <span style={{ fontSize: 12, color: "#51607A" }}>{done.length}/{docs.length} ready</span>)}
        <div style={{ height: 6, borderRadius: 6, background: "rgba(255,255,255,.1)", overflow: "hidden", marginBottom: 14 }}>
          <div style={{ height: "100%", width: pct + "%", background: "var(--aur)", borderRadius: 6, transition: ".3s" }} />
        </div>
        {docs.map((d) => (
          <label key={d} style={{ display: "flex", gap: 11, alignItems: "center", padding: "7px 0", cursor: "pointer", fontSize: 13.5 }}>
            <input type="checkbox" checked={done.includes(d)} onChange={() => toggle(d)} style={{ accentColor: "#1F6FB2", width: 16, height: 16, flex: "none" }} />
            <span style={{ color: done.includes(d) ? "#8794AB" : "#16243B", textDecoration: done.includes(d) ? "line-through" : "none" }}>{d}</span>
          </label>
        ))}
      </div>

      {flags.length > 0 && (
        <div className="lx-glass" style={{ padding: 18, marginBottom: 14 }}>
          {ttl(<AlertTriangle size={17} color="#C28A12" />, "Restrictions & standards to verify")}
          {flags.map((f, i) => (<div key={i} style={{ display: "flex", gap: 10, padding: "6px 0", fontSize: 13.5, color: "#51607A" }}><span style={{ color: "#C28A12" }}>•</span>{f}</div>))}
        </div>
      )}

      <div className="lx-glass" style={{ padding: 18, marginBottom: 14 }}>
        {ttl(<Scale size={17} color="#1E8E5A" />, "Indicative duties & taxes")}
        {cats.map((c) => (<div key={c} className="lx-hl"><b>{c}</b><span>{CAT_RULES[c]?.duty || "Varies by HS code"}</span></div>))}
        <div style={{ fontSize: 12, color: "#8794AB", marginTop: 10, lineHeight: 1.5 }}>Plus destination import VAT/GST and any anti-dumping or trade-remedy duties. Exact rates depend on the 6–10 digit HS code and any preferential trade agreement — confirm in {di.tariff}.</div>
      </div>

      <div className="lx-glass" style={{ padding: 18, marginBottom: 14 }}>
        {ttl(<Ship size={17} color="#1D4E89" />, "Exporter-side requirements")}
        {origins.map((o) => (
          <div key={o} className="lx-hl" style={{ flexDirection: "column", gap: 5, alignItems: "flex-start" }}>
            <b style={{ minWidth: 0 }}>{flag(o)} {cName(o)}</b><span style={{ color: "#51607A" }}>{exportNote(o)}</span>
          </div>
        ))}
      </div>

      <div className="lx-glass" style={{ padding: 18 }}>
        {ttl(<ShieldCheck size={17} color="#1F6FB2" />, "Restricted-party & sanctions screening")}
        <p style={{ fontSize: 13, color: "#51607A", lineHeight: 1.6, margin: 0 }}>Before contracting, screen both parties and the goods against official restricted-party and sanctions lists — e.g. the UN Consolidated List, US OFAC SDN, and the EU consolidated sanctions list — and check whether the goods are dual-use or export-controlled. When in doubt, engage a licensed customs broker or trade-compliance counsel.</p>
      </div>
    </div>
  );
}

function ComplianceCenter({ profile, onBack }) {
  const [origin, setOrigin] = useState(profile.role === "exporter" ? profile.country : "IN");
  const [dest, setDest] = useState(profile.role === "importer" ? profile.country : "DE");
  const [category, setCategory] = useState(CATS[0].id);
  return (
    <div style={{ maxWidth: 780 }}>
      <button className="lx-btn-2" style={{ marginBottom: 20 }} onClick={onBack}><ChevronLeft size={16} />Back</button>
      <h1 style={{ fontSize: 26, display: "flex", alignItems: "center", gap: 12 }}><ShieldCheck size={25} color="#1F6FB2" />Trade compliance checker</h1>
      <p style={{ color: "#51607A", margin: "8px 0 20px", fontSize: 14 }}>Pick a route and product type to see the documents, duties and restrictions that typically apply.</p>
      <div className="lx-glass" style={{ padding: 22, marginBottom: 20 }}>
        <div className="lx-3">
          <div className="lx-field"><label>Exporting from</label><select className="lx-in" value={origin} onChange={(e) => setOrigin(e.target.value)}>{COUNTRIES.map((c) => <option key={c[0]} value={c[0]} style={{ background: "#FFFFFF" }}>{c[2]} {c[1]}</option>)}</select></div>
          <div className="lx-field"><label>Importing to</label><select className="lx-in" value={dest} onChange={(e) => setDest(e.target.value)}>{COUNTRIES.map((c) => <option key={c[0]} value={c[0]} style={{ background: "#FFFFFF" }}>{c[2]} {c[1]}</option>)}</select></div>
          <div className="lx-field"><label>Product category</label><select className="lx-in" value={category} onChange={(e) => setCategory(e.target.value)}>{CATS.map((c) => <option key={c.id} style={{ background: "#FFFFFF" }}>{c.id}</option>)}</select></div>
        </div>
        <div style={{ fontSize: 13, color: "#51607A", display: "flex", alignItems: "center", gap: 8 }}><MapPin size={14} color="#1F6FB2" />{flag(origin)} {cName(origin)} <ArrowRight size={14} /> {flag(dest)} {cName(dest)} · {category}</div>
      </div>
      <ComplianceReport items={[{ origin, category }]} dest={dest} />
    </div>
  );
}

/* Browser persistence. Data is saved per-visitor in their own browser.
   For true multi-user (shared listings across everyone), replace this
   `store` object with calls to your backend API + database — the rest of
   the app already awaits store.get/set/del, so only this block changes. */
const LS = typeof window !== "undefined" && window.localStorage;
const store = {
  async get(k) { try { return LS ? (window.localStorage.getItem(k) ?? null) : null; } catch { return null; } },
  async set(k, v) { try { if (LS) window.localStorage.setItem(k, v); } catch {} },
  async del(k) { try { if (LS) window.localStorage.removeItem(k); } catch {} },
};
const uid = () => Math.random().toString(36).slice(2, 9);

/* WHERE REGISTRATIONS GO ------------------------------------------------------
   Leave this as "" and every signup stays only in that visitor's browser
   (nothing is collected — you, the owner, won't see other people's signups).
   To COLLECT + VIEW registrations: make a free form endpoint at formspree.io
   (or your own/Supabase API), then paste its URL here, e.g.
   const SUBMIT_ENDPOINT = "https://formspree.io/f/abcdwxyz";
   Each business that registers will then appear in that dashboard + email you. */
const SUBMIT_ENDPOINT = "";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap');
.lx{--navy:#0E2A47;--navy2:#1D4E89;--blue:#1F6FB2;--ink:#16243B;--mut:#51607A;--mut2:#8794AB;
  --line:#E4E9F1;--line2:#EEF2F7;--surface:#FFFFFF;--bg:#F4F6FA;--soft:#EFF3F8;
  --glass:#FFFFFF;--glass-2:#F5F8FC;--ok:#1E8E5A;--gold:#C28A12;
  --aur:linear-gradient(135deg,#0E2A47,#1D4E89);--v:#1D4E89;--m:#1F6FB2;--c:#1F6FB2;
  font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:var(--ink);
  min-height:100vh;position:relative;-webkit-font-smoothing:antialiased;background:var(--bg);}
.lx::before{content:'';position:fixed;inset:0;z-index:0;pointer-events:none;
  background:radial-gradient(60% 38% at 100% 0%,rgba(29,78,137,.05),transparent 60%),
  radial-gradient(50% 32% at 0% 4%,rgba(14,42,71,.04),transparent 55%);}
.lx *{box-sizing:border-box;}
.lx button{font-family:inherit;cursor:pointer;border:none;background:none;color:inherit;}
.lx input,.lx select,.lx textarea{font-family:inherit;color:var(--ink);}
.lx h1,.lx h2,.lx h3,.lx h4{font-family:'Sora',sans-serif;margin:0;letter-spacing:-.02em;color:var(--ink);}
.lx .mono{font-family:'JetBrains Mono',monospace;}
.lx .grad{background:var(--aur);-webkit-background-clip:text;background-clip:text;color:transparent;}
.lx ::selection{background:rgba(29,78,137,.18);}
.lx ::-webkit-scrollbar{height:9px;width:9px;}
.lx ::-webkit-scrollbar-thumb{background:#D2DAE6;border-radius:8px;}
.spin{animation:spin 1s linear infinite;color:var(--navy2);}
@keyframes spin{to{transform:rotate(360deg)}}

.lx-shell{position:relative;z-index:1;}
.lx-wrap{max-width:1240px;margin:0 auto;padding:24px 20px 110px;}

/* nav */
.lx-nav{position:sticky;top:0;z-index:40;background:rgba(255,255,255,.9);backdrop-filter:blur(14px);
  border-bottom:1px solid var(--line);}
.lx-nav-in{max-width:1240px;margin:0 auto;padding:13px 20px;display:flex;align-items:center;gap:16px;}
.lx-logo{display:flex;align-items:center;gap:11px;flex:none;}
.lx-orb{width:30px;height:30px;border-radius:8px;background:var(--aur);position:relative;}
.lx-orb::after{content:'';position:absolute;width:9px;height:9px;border-radius:2px;background:#fff;top:6px;left:6px;opacity:.9;}
.lx-logo .w{font-family:'Sora';font-weight:800;font-size:21px;letter-spacing:-.04em;color:var(--navy);}
.lx-srch{flex:1;display:flex;align-items:center;gap:10px;background:var(--bg);border:1px solid var(--line);
  border-radius:11px;padding:11px 15px;max-width:520px;transition:.18s;}
.lx-srch:focus-within{border-color:var(--blue);background:#fff;box-shadow:0 0 0 3px rgba(31,111,178,.12);}
.lx-srch input{border:none;outline:none;background:none;width:100%;font-size:14.5px;}
.lx-srch input::placeholder{color:var(--mut2);}
.lx-nbtn{display:flex;align-items:center;gap:8px;font-weight:600;font-size:14.5px;color:var(--mut);padding:9px 12px;border-radius:9px;transition:.16s;}
.lx-nbtn:hover{color:var(--navy);background:var(--soft);}
.lx-badge{position:absolute;top:-7px;right:-9px;background:var(--blue);color:#fff;font-size:10.5px;font-weight:800;border-radius:11px;min-width:18px;height:18px;display:grid;place-items:center;padding:0 4px;}

/* buttons */
.lx-btn{background:var(--aur);color:#fff;font-weight:700;font-size:14.5px;padding:13px 24px;border-radius:11px;
  display:inline-flex;align-items:center;justify-content:center;gap:9px;box-shadow:0 8px 20px -10px rgba(14,42,71,.5);transition:.16s;}
.lx-btn:hover{transform:translateY(-1px);box-shadow:0 12px 26px -10px rgba(14,42,71,.55);}
.lx-btn:disabled{opacity:.45;transform:none;box-shadow:none;cursor:not-allowed;}
.lx-btn-2{background:#fff;border:1px solid var(--line);color:var(--navy);font-weight:600;font-size:14px;padding:12px 20px;border-radius:11px;display:inline-flex;align-items:center;gap:8px;transition:.16s;}
.lx-btn-2:hover{border-color:#C3CEDD;background:var(--soft);}

/* glass -> clean card */
.lx-glass{background:var(--surface);border:1px solid var(--line);border-radius:16px;box-shadow:0 1px 2px rgba(16,36,59,.04);}
.lx-chips{display:flex;gap:9px;overflow-x:auto;padding:4px 0 6px;}
.lx-chip{flex:none;display:flex;align-items:center;gap:9px;padding:8px 15px 8px 8px;border-radius:40px;
  background:#fff;border:1px solid var(--line);font-weight:600;font-size:13.5px;color:var(--mut);transition:.16s;white-space:nowrap;}
.lx-chip:hover{color:var(--navy);border-color:#C3CEDD;}
.lx-chip.on{color:#fff;border-color:transparent;background:var(--aur);}
.lx-chip .e{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-size:16px;background:var(--soft);}
.lx-chip.on .e{background:rgba(255,255,255,.18);}

/* hero */
.lx-hero{position:relative;overflow:hidden;border-radius:20px;padding:52px 46px;margin-bottom:26px;
  background:linear-gradient(120deg,#FFFFFF,#EAF1F8 60%,#E3EDF7);border:1px solid var(--line);}
.lx-hero-slide{display:none;}
.lx-hero-slide.on{display:block;animation:fade .5s;}
@keyframes fade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.lx-hero h1{font-size:44px;font-weight:800;line-height:1.06;max-width:680px;}
.lx-hero p{font-size:16.5px;color:var(--mut);margin:16px 0 6px;max-width:520px;}
.lx-hero .moon{position:absolute;right:-30px;top:-26px;font-size:210px;opacity:.06;pointer-events:none;}
.lx-hero .ring{position:absolute;right:54px;bottom:-110px;width:300px;height:300px;border-radius:50%;border:1px solid rgba(14,42,71,.1);}
.lx-hdots{display:flex;gap:8px;margin-top:22px;}
.lx-hdots b{width:8px;height:8px;border-radius:50%;background:#C7D2E0;transition:.25s;cursor:pointer;}
.lx-hdots b.on{width:26px;border-radius:5px;background:var(--navy2);}
.lx-trust{display:flex;gap:26px;margin-top:28px;flex-wrap:wrap;}
.lx-trust div{font-size:13px;color:var(--mut);display:flex;align-items:center;gap:7px;}
.lx-trust b{font-family:'Sora';color:var(--navy);font-weight:700;}

.lx-sec-h{display:flex;align-items:center;justify-content:space-between;margin:30px 2px 16px;}
.lx-sec-h h2{font-size:22px;font-weight:700;display:flex;align-items:center;gap:10px;}

/* product grid */
.lx-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(238px,1fr));gap:18px;}
.lx-card{position:relative;text-align:left;width:100%;border-radius:16px;padding:14px;background:var(--surface);
  border:1px solid var(--line);transition:.18s;overflow:hidden;box-shadow:0 1px 2px rgba(16,36,59,.04);}
.lx-card:hover{transform:translateY(-3px);border-color:#C3CEDD;box-shadow:0 14px 30px -16px rgba(14,42,71,.3);}
.lx-pimg{height:172px;border-radius:12px;display:grid;place-items:center;font-size:74px;position:relative;overflow:hidden;}
.lx-pimg::after{content:'';position:absolute;inset:0;background:radial-gradient(60% 60% at 50% 28%,rgba(255,255,255,.22),transparent);}
.lx-off-tag{position:absolute;top:10px;left:10px;background:var(--navy);color:#fff;font-size:11px;font-weight:800;padding:4px 9px;border-radius:7px;z-index:2;letter-spacing:.02em;}
.lx-fav{position:absolute;top:9px;right:9px;width:32px;height:32px;border-radius:50%;background:#fff;
  display:grid;place-items:center;color:var(--mut);z-index:2;border:1px solid var(--line);box-shadow:0 1px 3px rgba(16,36,59,.12);}
.lx-fav.on{color:#C0453E;}
.lx-pname{font-size:14.5px;font-weight:600;line-height:1.32;margin:13px 2px 0;height:38px;overflow:hidden;}
.lx-rate{display:inline-flex;align-items:center;gap:7px;margin:9px 2px 7px;}
.lx-rchip{display:inline-flex;align-items:center;gap:3px;background:rgba(30,142,90,.1);color:#1E8E5A;font-size:12px;font-weight:700;padding:2px 7px;border-radius:6px;border:1px solid rgba(30,142,90,.22);}
.lx-rev{font-size:12px;color:var(--mut2);font-weight:600;}
.lx-price{font-family:'Sora';font-size:19px;font-weight:700;color:var(--navy);}
.lx-mrp{font-size:13px;color:var(--mut2);text-decoration:line-through;margin-left:8px;}
.lx-meta{font-size:11.5px;color:var(--mut2);margin:8px 2px 0;display:flex;align-items:center;gap:5px;}
.lx-assured{display:inline-flex;align-items:center;gap:3px;color:var(--blue);font-size:11px;font-weight:700;}

/* product page */
.lx-pp{display:grid;grid-template-columns:440px 1fr;gap:30px;}
.lx-gallery .main{height:380px;border-radius:18px;display:grid;place-items:center;font-size:170px;position:relative;overflow:hidden;border:1px solid var(--line);}
.lx-gallery .main::after{content:'';position:absolute;inset:0;background:radial-gradient(60% 55% at 50% 28%,rgba(255,255,255,.2),transparent);}
.lx-thumbs{display:flex;gap:10px;margin-top:12px;}
.lx-thumb{flex:1;height:74px;border-radius:11px;display:grid;place-items:center;font-size:30px;border:1px solid var(--line);position:relative;opacity:.62;transition:.16s;overflow:hidden;}
.lx-thumb .lbl{position:absolute;bottom:4px;font-size:9px;color:#fff;font-weight:700;letter-spacing:.04em;text-transform:uppercase;text-shadow:0 1px 2px rgba(0,0,0,.4);}
.lx-thumb.on{opacity:1;border-color:var(--blue);box-shadow:0 0 0 2px rgba(31,111,178,.25);}
.lx-pp h1{font-size:27px;font-weight:700;line-height:1.18;}
.lx-suplink{display:inline-flex;align-items:center;gap:7px;color:var(--blue);font-weight:600;font-size:13.5px;margin-top:8px;}
.lx-suplink:hover{text-decoration:underline;}
.lx-pricebig{font-family:'Sora';font-size:33px;font-weight:800;color:var(--navy);}
.lx-hl{display:flex;gap:14px;font-size:14px;padding:11px 0;border-bottom:1px solid var(--line);}
.lx-hl b{min-width:140px;color:var(--mut);font-weight:500;}
.lx-qty{display:inline-flex;align-items:center;background:#fff;border:1px solid var(--line);border-radius:11px;overflow:hidden;}
.lx-qty button{width:40px;height:42px;display:grid;place-items:center;color:var(--blue);}
.lx-qty span{min-width:64px;text-align:center;font-weight:700;font-family:'Sora';}
.lx-tabs{display:flex;gap:4px;margin:30px 0 18px;border-bottom:1px solid var(--line);}
.lx-tab{padding:12px 18px;font-weight:600;font-size:14.5px;color:var(--mut);border-bottom:2px solid transparent;margin-bottom:-1px;transition:.16s;}
.lx-tab.on{color:var(--navy);border-bottom-color:var(--navy2);}

.lx-rev-sum{display:flex;gap:34px;align-items:center;flex-wrap:wrap;margin-bottom:22px;}
.lx-bigrate{font-family:'Sora';font-size:52px;font-weight:800;line-height:1;color:var(--navy);}
.lx-bar{display:flex;align-items:center;gap:9px;font-size:12px;color:var(--mut);margin:3px 0;}
.lx-bar .track{width:160px;height:6px;border-radius:6px;background:var(--line2);overflow:hidden;}
.lx-bar .fill{height:100%;background:var(--navy2);border-radius:6px;}
.lx-rcard{padding:16px 0;border-bottom:1px solid var(--line);}
.lx-av{width:38px;height:38px;border-radius:50%;background:var(--aur);display:grid;place-items:center;font-weight:700;color:#fff;font-size:14px;flex:none;}

/* checkout steps */
.lx-steps{display:flex;align-items:center;gap:0;margin-bottom:28px;max-width:560px;}
.lx-step{display:flex;align-items:center;gap:10px;flex:1;}
.lx-step .dot{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-weight:700;font-size:14px;
  background:#fff;border:1px solid var(--line);color:var(--mut);flex:none;font-family:'Sora';}
.lx-step.on .dot,.lx-step.done .dot{background:var(--aur);color:#fff;border-color:transparent;}
.lx-step .lbl{font-size:13px;font-weight:600;color:var(--mut);}
.lx-step.on .lbl{color:var(--navy);}
.lx-step .conn{flex:1;height:2px;background:var(--line);margin:0 6px;}
.lx-step.done .conn{background:var(--navy2);}

.lx-field{margin-bottom:15px;}
.lx-field label{display:block;font-size:12.5px;color:var(--mut);font-weight:600;margin-bottom:7px;}
.lx-in{width:100%;background:#fff;border:1px solid var(--line);border-radius:10px;padding:13px 14px;font-size:14.5px;outline:none;transition:.16s;}
.lx-in::placeholder{color:var(--mut2);}
.lx-in:focus{border-color:var(--blue);box-shadow:0 0 0 3px rgba(31,111,178,.12);}
.lx-2{display:grid;grid-template-columns:1fr 1fr;gap:14px;}
.lx-3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;}
.lx-seg{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
.lx-segb{padding:16px;border-radius:12px;border:1px solid var(--line);background:#fff;text-align:left;transition:.16s;}
.lx-segb.on{border-color:var(--blue);background:#F1F6FB;box-shadow:0 0 0 1px var(--blue);}
.lx-segb .t{font-family:'Sora';font-weight:700;font-size:15px;display:flex;align-items:center;gap:8px;color:var(--navy);}
.lx-segb .d{font-size:12.5px;color:var(--mut);margin-top:4px;}

.lx-ov{position:fixed;inset:0;z-index:60;background:rgba(16,36,59,.4);backdrop-filter:blur(2px);}
.lx-drawer{position:fixed;top:0;right:0;bottom:0;width:420px;max-width:94vw;z-index:70;background:#fff;
  border-left:1px solid var(--line);display:flex;flex-direction:column;animation:slide .24s ease;box-shadow:-12px 0 40px rgba(16,36,59,.14);}
@keyframes slide{from{transform:translateX(100%)}to{transform:none}}
.lx-citem{display:flex;gap:13px;padding:15px 18px;border-bottom:1px solid var(--line);}
.lx-citem .im{width:62px;height:62px;border-radius:11px;display:grid;place-items:center;font-size:30px;flex:none;}
.lx-order{padding:18px;margin-bottom:14px;}
.lx-pill{font-size:11.5px;font-weight:700;padding:4px 11px;border-radius:30px;display:inline-flex;align-items:center;gap:6px;
  background:rgba(30,142,90,.1);color:#1E8E5A;border:1px solid rgba(30,142,90,.22);}

/* auth */
.lx-auth{min-height:100vh;display:grid;grid-template-columns:1.05fr 1fr;background:var(--bg);}
.lx-auth-art{position:relative;overflow:hidden;padding:54px;display:flex;flex-direction:column;justify-content:space-between;
  background:linear-gradient(160deg,#0E2A47,#16385F 55%,#1D4E89);color:#fff;}
.lx-auth-art h1,.lx-auth-art h2{color:#fff;}
.lx-auth-art .moon{position:absolute;right:-50px;top:50px;font-size:260px;opacity:.08;}
.lx-auth-art .blob{position:absolute;border-radius:50%;filter:blur(80px);}
.lx-auth-form{padding:48px 52px;display:flex;flex-direction:column;justify-content:center;overflow:auto;background:var(--bg);}
.lx-feat{display:flex;gap:12px;align-items:flex-start;margin-bottom:18px;position:relative;z-index:2;}
.lx-feat .fi{width:38px;height:38px;border-radius:10px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);display:grid;place-items:center;flex:none;}

.lx-empty{text-align:center;padding:80px 20px;color:var(--mut);}
.lx-empty .e{font-size:58px;margin-bottom:14px;opacity:.5;}
.lx-bnav{display:none;position:fixed;bottom:0;left:0;right:0;z-index:50;background:rgba(255,255,255,.94);backdrop-filter:blur(14px);border-top:1px solid var(--line);}
.lx-bnav button{flex:1;padding:10px 0;display:flex;flex-direction:column;align-items:center;gap:4px;color:var(--mut2);font-size:10.5px;font-weight:600;}
.lx-bnav button.on{color:var(--navy);}
.lx-bnav button.on svg{color:var(--blue);}
.lx-toast{position:fixed;bottom:96px;left:50%;transform:translateX(-50%);z-index:90;background:var(--navy);
  color:#fff;padding:13px 22px;border-radius:11px;font-weight:600;font-size:14px;box-shadow:0 16px 40px rgba(14,42,71,.35);animation:fade .25s;}

@media(max-width:980px){.lx-pp{grid-template-columns:1fr;}.lx-auth{grid-template-columns:1fr;}.lx-auth-art{display:none;}}
@media(max-width:720px){
  .lx-bnav{display:flex;}
  .lx-nbtn.hideM{display:none;}
  .lx-hero{padding:32px 22px;} .lx-hero h1{font-size:29px;} .lx-hero .moon{font-size:140px;}
  .lx-grid{grid-template-columns:1fr 1fr;gap:12px;}
  .lx-2,.lx-3,.lx-seg{grid-template-columns:1fr;}
  .lx-auth-form{padding:30px 22px;}
}
@media(prefers-reduced-motion:reduce){.lx *{animation:none!important;transition:none!important;}}
`;

export default function App() {
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState(null);
  const [route, setRoute] = useState({ name: "home" });
  const [listings, setListings] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [favs, setFavs] = useState([]);
  const [q, setQ] = useState(""); const [cat, setCat] = useState("");
  const [showCart, setShowCart] = useState(false);
  const [toast, setToast] = useState(""); const tT = useRef();

  useEffect(() => {
    (async () => {
      const p = await store.get("lx:profile"); if (p) setProfile(JSON.parse(p));
      if (db.dbEnabled) {
        let rows = await db.listListings();
        if (rows && rows.length === 0) {
          const s = SEED.map((x, i) => ({ ...x, id: uid(), createdAt: Date.now() - i * 6e6 }));
          await db.addListings(s); rows = await db.listListings();
        }
        setListings(rows || []);
      } else {
        let l = await store.get("lx:listings", true);
        if (!l) { const s = SEED.map((x, i) => ({ ...x, id: uid(), createdAt: Date.now() - i * 6e6 })); await store.set("lx:listings", JSON.stringify(s), true); setListings(s); }
        else setListings(JSON.parse(l));
      }
      const c = await store.get("lx:cart"); if (c) setCart(JSON.parse(c));
      const o = await store.get("lx:orders"); if (o) setOrders(JSON.parse(o));
      const f = await store.get("lx:favs"); if (f) setFavs(JSON.parse(f));
      setReady(true);
    })();
  }, []);

  const ping = (m) => { setToast(m); clearTimeout(tT.current); tT.current = setTimeout(() => setToast(""), 2100); };
  const go = (name, data) => { setRoute({ name, ...data }); window.scrollTo({ top: 0 }); };
  const saveListings = (n) => { setListings(n); store.set("lx:listings", JSON.stringify(n), true); };
  const saveCart = (n) => { setCart(n); store.set("lx:cart", JSON.stringify(n)); };
  const saveOrders = (n) => { setOrders(n); store.set("lx:orders", JSON.stringify(n)); };
  const saveFavs = (n) => { setFavs(n); store.set("lx:favs", JSON.stringify(n)); };

  if (!ready) return <div className="lx"><style>{css}</style><div style={{ display: "grid", placeItems: "center", height: "100vh", position: "relative", zIndex: 1 }}><RefreshCw className="spin" /></div></div>;
  if (!profile) return <><style>{css}</style><div className="lx"><Register onDone={(p) => { setProfile(p); store.set("lx:profile", JSON.stringify(p)); }} /></div></>;

  const cartCount = cart.length;
  const toggleFav = (id) => saveFavs(favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id]);
  const addToCart = (item, qty) => {
    const ex = cart.find((c) => c.id === item.id);
    saveCart(ex ? cart.map((c) => c.id === item.id ? { ...c, qty: c.qty + qty } : c)
      : [...cart, { id: item.id, product: item.product, emoji: item.emoji, price: item.price, currency: item.currency, unit: item.unit, company: item.company, category: item.category, origin: item.origin, qty }]);
    ping("Added to cart");
  };
  const placeOrder = (items, ship) => {
    const o = { id: uid(), items, total: items.reduce((a, c) => a + c.price * c.qty, 0), currency: items[0]?.currency || "USD", status: "Confirmed", at: Date.now(), ship };
    saveOrders([o, ...orders]); return o;
  };

  const filtered = listings.filter((l) => (l.product + l.company + l.category).toLowerCase().includes(q.toLowerCase()) && (!cat || l.category === cat));
  const deals = [...listings].sort((a, b) => (1 - b.price / b.mrp) - (1 - a.price / a.mrp)).slice(0, 8);
  const product = route.name === "product" ? listings.find((l) => l.id === route.id) : null;

  return (
    <div className="lx">
      <style>{css}</style>
      <div className="lx-shell">
        {/* nav */}
        <nav className="lx-nav"><div className="lx-nav-in">
          <button className="lx-logo" onClick={() => { go("home"); setCat(""); setQ(""); }}>
            <div className="lx-orb" /><div className="w">Lunexim</div>
          </button>
          <div className="lx-srch">
            <Search size={18} color="#51607A" />
            <input placeholder="Search products, suppliers, HS codes…" value={q} onChange={(e) => { setQ(e.target.value); go("home"); }} />
          </div>
          <button className="lx-nbtn hideM" onClick={() => go("account")}><Store size={18} /><span>Sell</span></button>
          <button className="lx-nbtn hideM" onClick={() => go("account")}><User size={18} /><span>{profile.name.split(" ")[0]}</span></button>
          <button className="lx-nbtn hideM" onClick={() => go("compliance")}><ShieldCheck size={18} /><span>Compliance</span></button>
          <button className="lx-nbtn" style={{ position: "relative" }} onClick={() => setShowCart(true)}>
            <span style={{ position: "relative" }}><ShoppingBag size={18} />{cartCount > 0 && <span className="lx-badge">{cartCount}</span>}</span>
          </button>
        </div></nav>

        <main className="lx-wrap">
          {route.name === "home" && (
            <>
              {!q && !cat && <Hero />}
              <div className="lx-chips">
                <button className={"lx-chip" + (!cat ? " on" : "")} onClick={() => setCat("")}><span className="e">✦</span>All</button>
                {CATS.map((c) => (
                  <button key={c.id} className={"lx-chip" + (cat === c.id ? " on" : "")} onClick={() => setCat(cat === c.id ? "" : c.id)}>
                    <span className="e" style={{ background: cat === c.id ? "rgba(255,255,255,.2)" : cg(c.id) }}>{c.emoji}</span>{c.short}
                  </button>
                ))}
              </div>

              {!q && !cat && <>
                <div className="lx-sec-h"><h2><Sparkles size={20} className="grad" style={{ color: "#1F6FB2" }} />Deals lighting up this week</h2></div>
                <div className="lx-grid">{deals.slice(0, 4).map((l) => <Card key={l.id} l={l} fav={favs.includes(l.id)} onFav={toggleFav} onOpen={() => go("product", { id: l.id })} />)}</div>
              </>}

              <div className="lx-sec-h"><h2>{q ? `Results for "${q}"` : cat || "Explore the marketplace"}</h2><span style={{ fontSize: 13, color: "#8794AB" }}>{filtered.length} listings</span></div>
              {filtered.length === 0
                ? <div className="lx-empty"><div className="e">🔭</div>Nothing here yet. Try a different search or category.</div>
                : <div className="lx-grid">{filtered.map((l) => <Card key={l.id} l={l} fav={favs.includes(l.id)} onFav={toggleFav} onOpen={() => go("product", { id: l.id })} />)}</div>}
            </>
          )}

          {route.name === "product" && product && (
            <ProductPage l={product} dest={profile.country} fav={favs.includes(product.id)} onFav={() => toggleFav(product.id)}
              onBack={() => go("home")} onSupplier={() => go("supplier", { company: product.company })}
              onAdd={(qty) => addToCart(product, qty)}
              onBuy={(qty) => { saveCart([{ id: product.id, product: product.product, emoji: product.emoji, price: product.price, currency: product.currency, unit: product.unit, company: product.company, category: product.category, origin: product.origin, qty }, ...cart.filter((c) => c.id !== product.id)]); go("checkout"); }} />
          )}

          {route.name === "supplier" && (
            <SupplierPage company={route.company} listings={listings} onBack={() => go("home")} onOpen={(id) => go("product", { id })} favs={favs} onFav={toggleFav} />
          )}

          {route.name === "checkout" && (
            <Checkout cart={cart} profile={profile} onBack={() => go("home")}
              onPlace={(ship) => { placeOrder(cart, ship); saveCart([]); ping("Order placed 🎉"); }} onDone={() => go("orders")} />
          )}

          {route.name === "orders" && <Orders orders={orders} onShop={() => go("home")} />}

          {route.name === "compliance" && <ComplianceCenter profile={profile} onBack={() => go("home")} />}

          {route.name === "account" && <Account profile={profile} listings={listings} favs={favs} onCompliance={() => go("compliance")}
            onList={(item) => { const it = { ...item, id: uid(), createdAt: Date.now() }; saveListings([it, ...listings]); if (db.dbEnabled) db.addListing(it); ping("Listing published"); go("home"); }}
            onReset={async () => {
              for (const k of ["lx:listings", "lx:cart", "lx:orders", "lx:favs", "lx:profile"]) await store.del(k);
              window.location.reload();
            }} />}
        </main>

        {showCart && <CartDrawer cart={cart} onClose={() => setShowCart(false)}
          onQty={(id, d) => saveCart(cart.map((c) => c.id === id ? { ...c, qty: Math.max(1, c.qty + d) } : c))}
          onRemove={(id) => saveCart(cart.filter((c) => c.id !== id))}
          onCheckout={() => { setShowCart(false); go("checkout"); }} />}

        {toast && <div className="lx-toast">{toast}</div>}

        <nav className="lx-bnav">
          <button className={route.name === "home" ? "on" : ""} onClick={() => { go("home"); setCat(""); }}><Home size={20} />Home</button>
          <button className={route.name === "orders" ? "on" : ""} onClick={() => go("orders")}><Package size={20} />Orders</button>
          <button onClick={() => setShowCart(true)} style={{ position: "relative" }}><span style={{ position: "relative" }}><ShoppingBag size={20} />{cartCount > 0 && <span className="lx-badge" style={{ top: -9 }}>{cartCount}</span>}</span>Cart</button>
          <button className={route.name === "account" ? "on" : ""} onClick={() => go("account")}><User size={20} />Account</button>
        </nav>
      </div>
    </div>
  );
}

function Hero() {
  const [i, setI] = useState(0);
  useEffect(() => { const r = window.matchMedia && window.matchMedia("(prefers-reduced-motion:reduce)").matches; if (r) return; const t = setInterval(() => setI((x) => (x + 1) % BANNERS.length), 5000); return () => clearInterval(t); }, []);
  const b = BANNERS[i];
  return (
    <div className="lx-hero">
      <div className="moon">{b.emoji}</div><div className="ring" />
      <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: "#51607A", marginBottom: 18 }}>Lunexim · global trade desk</div>
      {BANNERS.map((s, k) => (
        <div key={k} className={"lx-hero-slide" + (k === i ? " on" : "")}>
          <h1>{s.t} <span className="grad">{s.t2}</span></h1>
          <p>{s.s}</p>
        </div>
      ))}
      <div className="lx-hdots">{BANNERS.map((_, k) => <b key={k} className={k === i ? "on" : ""} onClick={() => setI(k)} />)}</div>
      <div className="lx-trust">
        <div><ShieldCheck size={16} color="#1E8E5A" /><b>Verified</b> suppliers</div>
        <div><Globe size={16} color="#1F6FB2" /><b>40+</b> countries</div>
        <div><Ship size={16} color="#1F6FB2" /><b>FOB / CIF</b> live pricing</div>
      </div>
    </div>
  );
}

function Card({ l, fav, onFav, onOpen }) {
  const off = Math.round((1 - l.price / l.mrp) * 100);
  return (
    <button className="lx-card" onClick={onOpen}>
      <div className="lx-pimg" style={{ background: cg(l.category) }}>
        {off > 0 && <span className="lx-off-tag">{off}% OFF</span>}
        <span className={"lx-fav" + (fav ? " on" : "")} onClick={(e) => { e.stopPropagation(); onFav(l.id); }}><Heart size={15} fill={fav ? "#C0453E" : "none"} /></span>
        <span style={{ position: "relative", zIndex: 1 }}>{l.emoji}</span>
      </div>
      <div className="lx-pname">{l.product}</div>
      <div className="lx-rate">
        <span className="lx-rchip">{l.rating}<Star size={9} fill="#1E8E5A" /></span>
        <span className="lx-rev">{fmt(l.reviews)}</span>
        {l.assured && <span className="lx-assured"><BadgeCheck size={13} />Assured</span>}
      </div>
      <div><span className="lx-price">{SYM[l.currency]}{fmt(l.price)}</span><span className="lx-mrp">{SYM[l.currency]}{fmt(l.mrp)}</span></div>
      <div className="lx-meta"><MapPin size={12} />{flag(l.origin)} {l.company} · MOQ {fmt(l.moq)} {l.unit}</div>
    </button>
  );
}

function ProductPage({ l, dest, fav, onFav, onBack, onSupplier, onAdd, onBuy }) {
  const [qty, setQty] = useState(l.moq);
  const [g, setG] = useState(0);
  const [tab, setTab] = useState("desc");
  const off = Math.round((1 - l.price / l.mrp) * 100);
  const angles = [135, 215, 60, 300]; const labels = ["Front", "Pack", "Detail", "Bulk"];
  const revs = reviewsFor(l);
  const dist = [0, 0, 0, 0, 0]; revs.forEach((r) => dist[5 - r.r]++);
  return (
    <div>
      <button className="lx-btn-2" style={{ marginBottom: 20 }} onClick={onBack}><ChevronLeft size={16} />Back to marketplace</button>
      <div className="lx-pp">
        <div className="lx-gallery">
          <div className="main" style={{ background: `linear-gradient(${angles[g]}deg,${catInfo(l.category).g[0]},${catInfo(l.category).g[1]})` }}>
            {off > 0 && <span className="lx-off-tag" style={{ top: 16, left: 16 }}>{off}% OFF</span>}
            <span style={{ position: "relative", zIndex: 1 }}>{l.emoji}</span>
          </div>
          <div className="lx-thumbs">
            {angles.map((a, k) => (
              <button key={k} className={"lx-thumb" + (g === k ? " on" : "")} style={{ background: `linear-gradient(${a}deg,${catInfo(l.category).g[0]},${catInfo(l.category).g[1]})` }} onClick={() => setG(k)}>
                {l.emoji}<span className="lbl">{labels[k]}</span>
              </button>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 18 }}>
            <button className="lx-btn-2" style={{ justifyContent: "center", padding: "15px" }} onClick={() => onAdd(qty)}><ShoppingBag size={18} />Add to cart</button>
            <button className="lx-btn" onClick={() => onBuy(qty)}><Zap size={18} fill="#fff" />Buy now</button>
          </div>
        </div>

        <div>
          <div style={{ fontSize: 12.5, color: "#8794AB", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".1em" }}>{l.category}</div>
          <h1 style={{ margin: "8px 0" }}>{l.product}</h1>
          <button className="lx-suplink" onClick={onSupplier}><Store size={15} />{flag(l.origin)} {l.company} · view store<CR size={14} /></button>
          <div className="lx-rate" style={{ margin: "16px 0" }}>
            <span className="lx-rchip" style={{ fontSize: 13, padding: "3px 9px" }}>{l.rating}<Star size={11} fill="#1E8E5A" /></span>
            <span className="lx-rev">{fmt(l.reviews)} ratings</span>
            {l.assured && <span className="lx-assured" style={{ fontSize: 12.5 }}><BadgeCheck size={15} />Lunexim Assured</span>}
            <button onClick={onFav} style={{ marginLeft: "auto", color: fav ? "#C0453E" : "#51607A", display: "flex", alignItems: "center", gap: 6, fontWeight: 600, fontSize: 13 }}><Heart size={16} fill={fav ? "#C0453E" : "none"} />{fav ? "Saved" : "Save"}</button>
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 4 }}>
            <span className="lx-pricebig">{SYM[l.currency]}{fmt(l.price)}</span>
            <span className="lx-mrp" style={{ fontSize: 16 }}>{SYM[l.currency]}{fmt(l.mrp)}</span>
            {off > 0 && <span style={{ color: "#1E8E5A", fontWeight: 700 }}>{off}% off</span>}
          </div>
          <div style={{ fontSize: 12.5, color: "#8794AB", marginBottom: 20 }}>per {l.unit} · exclusive of freight & duties</div>

          <div className="lx-glass" style={{ padding: "4px 18px", marginBottom: 22 }}>
            <div className="lx-hl"><b>Supplier</b><span>{flag(l.origin)} {l.company}, {cName(l.origin)}</span></div>
            <div className="lx-hl"><b>Minimum order</b><span>{fmt(l.moq)} {l.unit}</span></div>
            <div className="lx-hl"><b>Incoterm</b><span>{l.incoterm}</span></div>
            <div className="lx-hl" style={{ borderBottom: "none" }}><b>Delivery</b><span style={{ display: "flex", alignItems: "center", gap: 7 }}><Truck size={15} color="#1F6FB2" />Est. 14–28 days by sea</span></div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ fontWeight: 600, fontSize: 14 }}>Quantity</span>
            <div className="lx-qty">
              <button onClick={() => setQty(Math.max(l.moq, qty - l.moq))}><Minus size={16} /></button>
              <span>{fmt(qty)}</span>
              <button onClick={() => setQty(qty + l.moq)}><Plus size={16} /></button>
            </div>
            <span style={{ fontSize: 13, color: "#51607A" }}>subtotal <b className="grad" style={{ fontFamily: "Sora", fontWeight: 700 }}>{SYM[l.currency]}{fmt(l.price * qty)}</b></span>
          </div>
        </div>
      </div>

      {/* tabs */}
      <div className="lx-tabs">
        {["desc", "specs", "reviews", "compliance"].map((t) => (
          <button key={t} className={"lx-tab" + (tab === t ? " on" : "")} onClick={() => setTab(t)}>
            {{ desc: "Description", specs: "Specifications", reviews: `Reviews (${revs.length})`, compliance: "Trade compliance" }[t]}
          </button>
        ))}
      </div>
      {tab === "desc" && <p style={{ fontSize: 15, lineHeight: 1.7, color: "#51607A", maxWidth: 760 }}>{l.desc}</p>}
      {tab === "specs" && (
        <div className="lx-glass" style={{ padding: "4px 18px", maxWidth: 560 }}>
          {[["Category", l.category], ["Country of origin", `${flag(l.origin)} ${cName(l.origin)}`], ["Unit price", `${SYM[l.currency]}${fmt(l.price)} / ${l.unit}`], ["MOQ", `${fmt(l.moq)} ${l.unit}`], ["Incoterm", l.incoterm], ["Supplier", l.company]].map(([k, v]) => (
            <div key={k} className="lx-hl"><b>{k}</b><span>{v}</span></div>
          ))}
        </div>
      )}
      {tab === "reviews" && (
        <div>
          <div className="lx-rev-sum">
            <div style={{ textAlign: "center" }}>
              <div className="lx-bigrate grad">{l.rating}</div>
              <div style={{ color: "#C28A12", margin: "4px 0" }}>{"★".repeat(Math.round(l.rating))}<span style={{ color: "#D5DCE6" }}>{"★".repeat(5 - Math.round(l.rating))}</span></div>
              <div style={{ fontSize: 12, color: "#8794AB" }}>{fmt(l.reviews)} ratings</div>
            </div>
            <div>{[5, 4, 3, 2, 1].map((s, k) => (
              <div key={s} className="lx-bar"><span style={{ width: 12 }}>{s}</span><Star size={11} fill="#C28A12" color="#C28A12" />
                <div className="track"><div className="fill" style={{ width: `${(dist[k] / revs.length) * 100}%` }} /></div></div>
            ))}</div>
          </div>
          {revs.map((rv, k) => (
            <div key={k} className="lx-rcard" style={{ display: "flex", gap: 14 }}>
              <div className="lx-av">{rv.n[0]}</div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <b style={{ fontFamily: "Sora", fontSize: 14 }}>{rv.n}</b>
                  <span className="lx-rchip" style={{ fontSize: 11, padding: "1px 6px" }}>{rv.r}<Star size={8} fill="#1E8E5A" /></span>
                  <span style={{ fontSize: 12, color: "#8794AB" }}>{flag(rv.c)} verified buyer</span>
                </div>
                <p style={{ fontSize: 14, color: "#51607A", margin: "7px 0 0", lineHeight: 1.55 }}>{rv.t}</p>
              </div>
            </div>
          ))}
        </div>
      )}
      {tab === "compliance" && <ComplianceReport items={[{ origin: l.origin, category: l.category }]} dest={dest} />}
    </div>
  );
}

function SupplierPage({ company, listings, onBack, onOpen, favs, onFav }) {
  const items = listings.filter((l) => l.company === company);
  const s = items[0] || {};
  const avg = items.length ? (items.reduce((a, c) => a + c.rating, 0) / items.length).toFixed(1) : "—";
  const totalRev = items.reduce((a, c) => a + c.reviews, 0);
  return (
    <div>
      <button className="lx-btn-2" style={{ marginBottom: 20 }} onClick={onBack}><ChevronLeft size={16} />Back</button>
      <div style={{ borderRadius: 26, overflow: "hidden", border: "1px solid var(--line)", marginBottom: 24 }}>
        <div style={{ height: 150, background: cg(s.category || CATS[0].id), position: "relative" }}>
          <div style={{ position: "absolute", inset: 0, background: "radial-gradient(70% 100% at 30% 0%,rgba(255,255,255,.25),transparent)" }} />
        </div>
        <div style={{ padding: "0 28px 26px", marginTop: -42, position: "relative" }}>
          <div style={{ width: 84, height: 84, borderRadius: 22, background: "var(--aur)", display: "grid", placeItems: "center", fontSize: 36, fontWeight: 800, fontFamily: "Sora", color: "#fff", border: "3px solid #FFFFFF", boxShadow: "0 0 30px rgba(14,42,71,0.16)" }}>{company[0]}</div>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginTop: 16 }}>
            <div>
              <h1 style={{ fontSize: 26 }}>{company}</h1>
              <div style={{ color: "#51607A", fontSize: 14, marginTop: 6, display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                <span><MapPin size={14} style={{ verticalAlign: -2 }} /> {flag(s.origin)} {cName(s.origin)}</span>
                <span className="lx-rchip">{avg}<Star size={10} fill="#1E8E5A" /></span>
                <span>{fmt(totalRev)} ratings</span>
                {s.assured && <span className="lx-assured"><BadgeCheck size={14} />Lunexim Assured</span>}
              </div>
            </div>
            <button className="lx-btn-2"><Mail size={16} />Contact supplier</button>
          </div>
        </div>
      </div>
      <div className="lx-sec-h"><h2>{items.length} products from this supplier</h2></div>
      <div className="lx-grid">{items.map((l) => <Card key={l.id} l={l} fav={favs.includes(l.id)} onFav={onFav} onOpen={() => onOpen(l.id)} />)}</div>
    </div>
  );
}

function CartDrawer({ cart, onClose, onQty, onRemove, onCheckout }) {
  const total = cart.reduce((a, c) => a + c.price * c.qty, 0); const cur = cart[0]?.currency || "USD";
  return (
    <>
      <div className="lx-ov" onClick={onClose} />
      <aside className="lx-drawer">
        <div style={{ padding: 20, borderBottom: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <h3 style={{ fontSize: 18 }}>Your cart · {cart.length}</h3>
          <button onClick={onClose} style={{ color: "#51607A" }}><X size={22} /></button>
        </div>
        {cart.length === 0
          ? <div className="lx-empty" style={{ flex: 1, display: "grid", placeContent: "center" }}><div className="e">🛍️</div>Your cart is empty.</div>
          : <>
            <div style={{ flex: 1, overflow: "auto" }}>
              {cart.map((c) => (
                <div key={c.id} className="lx-citem">
                  <div className="im" style={{ background: cg(c.category) }}>{c.emoji}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, lineHeight: 1.3 }}>{c.product}</div>
                    <div style={{ fontSize: 12, color: "#8794AB", margin: "3px 0 9px" }}>{c.company}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div className="lx-qty" style={{ transform: "scale(.85)", transformOrigin: "left" }}>
                        <button onClick={() => onQty(c.id, -1)}><Minus size={14} /></button><span>{fmt(c.qty)}</span><button onClick={() => onQty(c.id, 1)}><Plus size={14} /></button>
                      </div>
                      <b style={{ fontFamily: "Sora" }}>{SYM[c.currency]}{fmt(c.price * c.qty)}</b>
                      <button onClick={() => onRemove(c.id)} style={{ marginLeft: "auto", color: "#8794AB" }}><Trash2 size={16} /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ padding: 20, borderTop: "1px solid var(--line)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}><span style={{ color: "#51607A" }}>Subtotal</span><b style={{ fontFamily: "Sora", fontSize: 19 }}>{SYM[cur]}{fmt(total)}</b></div>
              <button className="lx-btn" style={{ width: "100%" }} onClick={onCheckout}>Proceed to checkout <ArrowRight size={17} /></button>
            </div>
          </>}
      </aside>
    </>
  );
}

function Checkout({ cart, profile, onBack, onPlace, onDone }) {
  const [step, setStep] = useState(0);
  const [placed, setPlaced] = useState(null);
  const [ack, setAck] = useState(false);
  const [ship, setShip] = useState({ company: profile.company, contact: profile.name, country: profile.country, port: "", incoterm: "FOB", mode: "Sea FCL", notes: "" });
  const total = cart.reduce((a, c) => a + c.price * c.qty, 0); const cur = cart[0]?.currency || "USD";
  const set = (k) => (e) => setShip({ ...ship, [k]: e.target.value });
  const steps = ["Shipping", "Logistics", "Compliance", "Review"];

  if (cart.length === 0 && !placed) return <div className="lx-empty"><div className="e">🛍️</div>Your cart is empty.<div style={{ marginTop: 16 }}><button className="lx-btn" onClick={onBack}>Browse products</button></div></div>;

  if (placed) return (
    <div style={{ maxWidth: 560, margin: "20px auto", textAlign: "center" }}>
      <div style={{ width: 80, height: 80, borderRadius: "50%", background: "var(--aur)", display: "grid", placeItems: "center", margin: "0 auto 22px", boxShadow: "0 0 40px rgba(14,42,71,0.16)" }}><Check size={40} color="#fff" /></div>
      <h1 style={{ fontSize: 28 }}>Order <span className="grad">confirmed</span></h1>
      <p style={{ color: "#51607A", margin: "12px 0 6px" }}>Your proforma request has been sent to the supplier{cart.length > 1 ? "s" : ""}. They'll confirm freight and issue a proforma invoice.</p>
      <div className="mono" style={{ color: "#1F6FB2", marginBottom: 26 }}>Order #{placed.id.toUpperCase()} · {SYM[placed.currency]}{fmt(placed.total)}</div>
      <button className="lx-btn" onClick={onDone}>View my orders <ArrowRight size={16} /></button>
    </div>
  );

  return (
    <div style={{ maxWidth: 880, margin: "0 auto" }}>
      <button className="lx-btn-2" style={{ marginBottom: 22 }} onClick={onBack}><ChevronLeft size={16} />Back</button>
      <div className="lx-steps">
        {steps.map((s, k) => (
          <div key={s} className={"lx-step" + (k === step ? " on" : k < step ? " done" : "")}>
            <div className="dot">{k < step ? <Check size={16} /> : k + 1}</div><div className="lbl">{s}</div>
            {k < steps.length - 1 && <div className="conn" />}
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 24, alignItems: "start" }}>
        <div className="lx-glass" style={{ padding: 26 }}>
          {step === 0 && <>
            <h3 style={{ fontSize: 18, marginBottom: 18 }}>Shipping & contact</h3>
            <div className="lx-2">
              <div className="lx-field"><label>Company</label><input className="lx-in" value={ship.company} onChange={set("company")} /></div>
              <div className="lx-field"><label>Contact name</label><input className="lx-in" value={ship.contact} onChange={set("contact")} /></div>
            </div>
            <div className="lx-2">
              <div className="lx-field"><label>Destination country</label><select className="lx-in" value={ship.country} onChange={set("country")}>{COUNTRIES.map((c) => <option key={c[0]} value={c[0]} style={{ background: "#FFFFFF" }}>{c[2]} {c[1]}</option>)}</select></div>
              <div className="lx-field"><label>Destination port / city</label><input className="lx-in" placeholder="e.g. Rotterdam, Nhava Sheva" value={ship.port} onChange={set("port")} /></div>
            </div>
          </>}
          {step === 1 && <>
            <h3 style={{ fontSize: 18, marginBottom: 18 }}>Logistics terms</h3>
            <div className="lx-field"><label>Incoterm</label>
              <div className="lx-chips" style={{ flexWrap: "wrap" }}>
                {["FOB", "CIF", "EXW", "DDP", "CFR", "FCA"].map((t) => <button key={t} className={"lx-chip" + (ship.incoterm === t ? " on" : "")} onClick={() => setShip({ ...ship, incoterm: t })}>{t}</button>)}
              </div>
            </div>
            <div className="lx-field" style={{ marginTop: 14 }}><label>Shipping mode</label>
              <div className="lx-seg">
                {[["Sea FCL", <Ship size={17} />], ["Sea LCL", <Ship size={17} />], ["Air freight", <Plane size={17} />], ["Courier", <Truck size={17} />]].map(([m, ic]) => (
                  <button key={m} className={"lx-segb" + (ship.mode === m ? " on" : "")} onClick={() => setShip({ ...ship, mode: m })}><div className="t">{ic}{m}</div></button>
                ))}
              </div>
            </div>
            <div className="lx-field" style={{ marginTop: 14 }}><label>Notes to supplier (optional)</label><textarea className="lx-in" rows={3} placeholder="Target delivery window, certifications, labelling…" value={ship.notes} onChange={set("notes")} /></div>
          </>}
          {step === 2 && (
            <div>
              <h3 style={{ fontSize: 18, marginBottom: 6 }}>Trade compliance & documents</h3>
              <p style={{ fontSize: 13, color: "#51607A", marginBottom: 16 }}>For shipments arriving in {flag(ship.country)} {cName(ship.country)}.</p>
              <ComplianceReport items={cart.map((c) => ({ origin: c.origin, category: c.category }))} dest={ship.country} />
              <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13, color: "#51607A", marginTop: 18, cursor: "pointer" }}>
                <input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} style={{ marginTop: 2, accentColor: "#1F6FB2", width: 16, height: 16, flex: "none" }} />
                <span>I understand this is general guidance, not legal advice, and I'll confirm requirements with the official customs authority or a licensed customs broker before shipping.</span>
              </label>
            </div>
          )}
          {step === 3 && <>
            <h3 style={{ fontSize: 18, marginBottom: 18 }}>Review your request</h3>
            <div className="lx-hl"><b>Ship to</b><span>{ship.company} · {ship.port || "port TBD"}, {flag(ship.country)} {cName(ship.country)}</span></div>
            <div className="lx-hl"><b>Terms</b><span>{ship.incoterm} · {ship.mode}</span></div>
            <div className="lx-hl"><b>Contact</b><span>{ship.contact}</span></div>
            {ship.notes && <div className="lx-hl" style={{ flexDirection: "column", gap: 4 }}><b>Notes</b><span style={{ color: "#51607A" }}>{ship.notes}</span></div>}
            <div style={{ marginTop: 18, fontSize: 13, color: "#51607A", display: "flex", gap: 9 }}><ShieldCheck size={18} color="#1E8E5A" />No card charged now — suppliers confirm freight and send a proforma invoice. Pay securely via Lunexim escrow on confirmation.</div>
          </>}

          <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
            {step > 0 && <button className="lx-btn-2" onClick={() => setStep(step - 1)}>Back</button>}
            {step < 3
              ? <button className="lx-btn" style={{ marginLeft: "auto" }} disabled={(step === 0 && !ship.port) || (step === 2 && !ack)} onClick={() => setStep(step + 1)}>Continue <ArrowRight size={16} /></button>
              : <button className="lx-btn" style={{ marginLeft: "auto" }} onClick={() => { setPlaced(onPlace({ ...ship, compliance: "acknowledged" })); }}>Place order <Check size={17} /></button>}
          </div>
        </div>

        <div className="lx-glass" style={{ padding: 22 }}>
          <h3 style={{ fontSize: 16, marginBottom: 14 }}>Order summary</h3>
          {cart.map((c) => (
            <div key={c.id} style={{ display: "flex", gap: 11, alignItems: "center", marginBottom: 13 }}>
              <div style={{ width: 44, height: 44, borderRadius: 11, display: "grid", placeItems: "center", fontSize: 22, background: cg(c.category) }}>{c.emoji}</div>
              <div style={{ flex: 1, fontSize: 12.5, lineHeight: 1.3 }}>{c.product}<div style={{ color: "#8794AB" }}>{fmt(c.qty)} {c.unit}</div></div>
              <b style={{ fontSize: 13, fontFamily: "Sora" }}>{SYM[c.currency]}{fmt(c.price * c.qty)}</b>
            </div>
          ))}
          <div style={{ borderTop: "1px solid var(--line)", marginTop: 12, paddingTop: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: "#51607A" }}>Goods total</span><b className="grad" style={{ fontFamily: "Sora", fontSize: 22, fontWeight: 800 }}>{SYM[cur]}{fmt(total)}</b>
          </div>
          <div style={{ fontSize: 11.5, color: "#8794AB", marginTop: 6 }}>+ freight & duties at confirmation</div>
        </div>
      </div>
    </div>
  );
}

function Orders({ orders, onShop }) {
  if (!orders.length) return <div className="lx-empty"><div className="e">📦</div>No orders yet.<div style={{ marginTop: 16 }}><button className="lx-btn" onClick={onShop}>Start sourcing</button></div></div>;
  return (
    <div>
      <h1 style={{ fontSize: 26, marginBottom: 18 }}>My orders</h1>
      {orders.map((o) => (
        <div key={o.id} className="lx-glass lx-order">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
            <span className="lx-pill"><span style={{ width: 7, height: 7, borderRadius: "50%", background: "#1E8E5A" }} />{o.status}</span>
            <span className="mono" style={{ fontSize: 12, color: "#8794AB" }}>#{o.id.toUpperCase()} · {new Date(o.at).toLocaleDateString()}</span>
          </div>
          {o.items.map((it) => (
            <div key={it.id} style={{ display: "flex", gap: 13, alignItems: "center", padding: "8px 0" }}>
              <div style={{ width: 50, height: 50, borderRadius: 12, display: "grid", placeItems: "center", fontSize: 24, background: cg(it.category) }}>{it.emoji}</div>
              <div style={{ flex: 1, fontSize: 14 }}>{it.product}<div style={{ fontSize: 12, color: "#8794AB" }}>{it.company} · {fmt(it.qty)} {it.unit}</div></div>
              <b style={{ fontFamily: "Sora" }}>{SYM[it.currency]}{fmt(it.price * it.qty)}</b>
            </div>
          ))}
          {o.ship && <div style={{ fontSize: 12.5, color: "#51607A", marginTop: 10, display: "flex", alignItems: "center", gap: 7 }}><Ship size={14} color="#1F6FB2" />{o.ship.incoterm} · {o.ship.mode} → {o.ship.port || "TBD"}, {flag(o.ship.country)} {cName(o.ship.country)}</div>}
          <div style={{ borderTop: "1px solid var(--line)", marginTop: 12, paddingTop: 12, display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
            <span>Goods total</span><span style={{ fontFamily: "Sora" }}>{SYM[o.currency]}{fmt(o.total)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function Account({ profile, listings, favs, onList, onReset, onCompliance }) {
  const [sell, setSell] = useState(false);
  const mine = listings.filter((l) => l.company === profile.company);
  return (
    <div style={{ maxWidth: 760 }}>
      <div className="lx-glass" style={{ padding: 24, display: "flex", alignItems: "center", gap: 18, marginBottom: 16 }}>
        <div style={{ width: 64, height: 64, borderRadius: 20, background: "var(--aur)", display: "grid", placeItems: "center", fontSize: 26, fontWeight: 800, fontFamily: "Sora", color: "#fff", boxShadow: "0 0 28px rgba(14,42,71,0.16)" }}>{profile.name[0]}</div>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: 21 }}>{profile.name}</h1>
          <div style={{ fontSize: 13.5, color: "#51607A", marginTop: 4 }}>{profile.company} · {flag(profile.country)} {cName(profile.country)}</div>
        </div>
        <span className="lx-pill" style={{ background: "rgba(14,42,71,0.16)", color: "#1D4E89", borderColor: "rgba(14,42,71,0.16)", textTransform: "capitalize" }}>{profile.role}</span>
      </div>
      {!sell ? <>
        <div className="lx-glass" style={{ padding: 24, marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <div><h3 style={{ fontSize: 17 }}>Sell on Lunexim</h3><div style={{ fontSize: 13.5, color: "#51607A", marginTop: 4 }}>List export products and reach verified importers worldwide.</div></div>
          <button className="lx-btn" onClick={() => setSell(true)}><Store size={17} />List a product</button>
        </div>
        <div className="lx-glass" style={{ padding: 24, marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <div><h3 style={{ fontSize: 17 }}>Trade compliance center</h3><div style={{ fontSize: 13.5, color: "#51607A", marginTop: 4 }}>Check documents, duties & restrictions for any origin → destination.</div></div>
          <button className="lx-btn-2" onClick={onCompliance}><ShieldCheck size={17} />Open checker</button>
        </div>
        {mine.length > 0 && <div className="lx-glass" style={{ padding: 22, marginBottom: 16 }}>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: "#8794AB", letterSpacing: ".08em", marginBottom: 10 }}>YOUR LISTINGS</div>
          {mine.map((l) => <div key={l.id} style={{ display: "flex", gap: 12, alignItems: "center", padding: "9px 0", borderTop: "1px solid var(--line)" }}>
            <div style={{ width: 42, height: 42, borderRadius: 11, display: "grid", placeItems: "center", fontSize: 20, background: cg(l.category) }}>{l.emoji}</div>
            <div style={{ flex: 1, fontSize: 14 }}>{l.product}</div><b style={{ fontFamily: "Sora", fontSize: 13 }}>{SYM[l.currency]}{fmt(l.price)}</b>
          </div>)}
        </div>}
        <button className="lx-btn-2" onClick={onReset}><RefreshCw size={15} />Reset demo data</button>
        <p style={{ fontSize: 11.5, color: "#8794AB", marginTop: 14, lineHeight: 1.6, maxWidth: 620 }}>Prototype: listings are shared so the marketplace stays populated; your cart, orders and profile are saved to this session. A live launch adds real authentication, supplier KYC/verification, escrow payments and shipping/customs APIs.</p>
      </> : <SellForm profile={profile} onCancel={() => setSell(false)} onList={onList} />}
    </div>
  );
}

function SellForm({ profile, onCancel, onList }) {
  const [f, setF] = useState({ product: "", category: CATS[0].id, emoji: "📦", price: "", mrp: "", currency: "USD", unit: "unit", moq: "", incoterm: "FOB", desc: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const valid = f.product.trim() && f.price && f.moq;
  return (
    <div className="lx-glass" style={{ padding: 26 }}>
      <h3 style={{ fontSize: 19 }}>List a product for export</h3>
      <div style={{ fontSize: 13, color: "#51607A", margin: "6px 0 20px" }}>Listed under {flag(profile.country)} {cName(profile.country)} · {profile.company}</div>
      <div className="lx-field"><label>Product name</label><input className="lx-in" placeholder="e.g. Organic Turmeric Powder, 25kg" value={f.product} onChange={set("product")} /></div>
      <div className="lx-2">
        <div className="lx-field"><label>Category</label><select className="lx-in" value={f.category} onChange={set("category")}>{CATS.map((c) => <option key={c.id} style={{ background: "#FFFFFF" }}>{c.id}</option>)}</select></div>
        <div className="lx-field"><label>Thumbnail emoji</label><input className="lx-in" value={f.emoji} onChange={set("emoji")} maxLength={2} /></div>
      </div>
      <div className="lx-3">
        <div className="lx-field"><label>Price</label><input className="lx-in" type="number" value={f.price} onChange={set("price")} /></div>
        <div className="lx-field"><label>List price (MRP)</label><input className="lx-in" type="number" value={f.mrp} onChange={set("mrp")} /></div>
        <div className="lx-field"><label>Currency</label><select className="lx-in" value={f.currency} onChange={set("currency")}>{Object.keys(SYM).map((c) => <option key={c} style={{ background: "#FFFFFF" }}>{c}</option>)}</select></div>
      </div>
      <div className="lx-3">
        <div className="lx-field"><label>Per unit</label><input className="lx-in" placeholder="kg / MT / unit" value={f.unit} onChange={set("unit")} /></div>
        <div className="lx-field"><label>MOQ</label><input className="lx-in" type="number" value={f.moq} onChange={set("moq")} /></div>
        <div className="lx-field"><label>Incoterm</label><select className="lx-in" value={f.incoterm} onChange={set("incoterm")}>{["FOB", "CIF", "EXW", "DDP", "CFR", "FCA"].map((c) => <option key={c} style={{ background: "#FFFFFF" }}>{c}</option>)}</select></div>
      </div>
      <div className="lx-field"><label>Description</label><textarea className="lx-in" rows={3} placeholder="Grade, packing, certifications, lead time…" value={f.desc} onChange={set("desc")} /></div>
      <div style={{ display: "flex", gap: 10 }}>
        <button className="lx-btn" disabled={!valid} onClick={() => onList({ ...f, price: Number(f.price), mrp: Number(f.mrp || f.price * 1.4), moq: Number(f.moq), origin: profile.country, company: profile.company, rating: 4.0, reviews: 0, assured: false })}><Plus size={17} />Publish listing</button>
        <button className="lx-btn-2" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}

function Register({ onDone }) {
  const ENTITY = ["Sole Proprietorship", "Partnership", "Limited Liability Company (LLC)", "Private Limited (Pvt Ltd)", "Public Limited", "Limited Liability Partnership (LLP)", "Corporation", "Other"];
  const TAXT = ["GST", "VAT", "EIN", "TIN", "ABN", "Other"];
  const EMP = ["1–10", "11–50", "51–200", "201–500", "500+"];
  const VOL = ["Under $100k", "$100k – $1M", "$1M – $10M", "$10M – $50M", "$50M+"];
  const [sending, setSending] = useState(false);
  const [f, setF] = useState({
    role: "importer", contactName: "", title: "", email: "", phone: "", password: "",
    legalName: "", tradeName: "", entity: ENTITY[3], established: "", employees: EMP[0], website: "",
    regNo: "", iecEori: "", taxType: "GST", taxNo: "",
    street: "", city: "", state: "", postal: "", country: "IN",
    cats: [], markets: "", volume: VOL[0], certs: "", terms: false,
  });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toggleCat = (id) => setF({ ...f, cats: f.cats.includes(id) ? f.cats.filter((x) => x !== id) : [...f.cats, id] });
  const valid = f.contactName.trim() && f.title.trim() && /\S+@\S+\.\S+/.test(f.email) && f.phone.trim()
    && f.password.length >= 4 && f.legalName.trim() && f.city.trim() && f.country && f.terms;

  const submit = async () => {
    setSending(true);
    const { password, ...rest } = f;
    const record = { ...rest, submittedAt: new Date().toISOString() };
    if (SUBMIT_ENDPOINT) {
      try { await fetch(SUBMIT_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(record) }); } catch (e) { /* still proceed */ }
    }
    try { await db.submitRegistration(record); } catch (e) { /* still proceed */ }
    onDone({ role: f.role, name: f.contactName.trim(), title: f.title.trim(), email: f.email.trim(), phone: f.phone.trim(),
      company: f.legalName.trim(), tradeName: f.tradeName.trim(), entity: f.entity, taxNo: f.taxNo.trim(),
      country: f.country, city: f.city.trim(), cats: f.cats, volume: f.volume });
  };

  const Sec = ({ icon, t, s }) => (
    <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "26px 0 14px" }}>
      <div style={{ width: 30, height: 30, borderRadius: 8, background: "#EFF3F8", border: "1px solid var(--line)", display: "grid", placeItems: "center", color: "var(--navy2)" }}>{icon}</div>
      <div><div style={{ fontFamily: "Sora", fontWeight: 700, fontSize: 15, color: "var(--navy)" }}>{t}</div>{s && <div style={{ fontSize: 12, color: "var(--mut2)" }}>{s}</div>}</div>
    </div>
  );

  return (
    <div className="lx-shell">
      <div className="lx-auth">
        <div className="lx-auth-art">
          <div className="moon">🌐</div>
          <div className="blob" style={{ width: 320, height: 320, background: "rgba(255,255,255,.06)", top: -60, left: -80 }} />
          <div className="blob" style={{ width: 280, height: 280, background: "rgba(255,255,255,.05)", bottom: -40, right: 20 }} />
          <div style={{ position: "relative", zIndex: 2 }}>
            <div className="lx-logo"><div className="lx-orb" /><div className="w" style={{ fontSize: 24, color: "#fff" }}>Lunexim</div></div>
          </div>
          <div style={{ position: "relative", zIndex: 2 }}>
            <h1 style={{ fontSize: 36, lineHeight: 1.12, maxWidth: 440 }}>Register your business for global trade.</h1>
            <p style={{ color: "#C7D4E6", margin: "16px 0 30px", maxWidth: 410, fontSize: 15.5 }}>One verified profile to source, sell, quote, and ship across borders — with compliance built in.</p>
            <div className="lx-feat"><div className="fi"><BadgeCheck size={18} color="#fff" /></div><div><b style={{ fontFamily: "Sora" }}>Verified profiles</b><div style={{ fontSize: 13, color: "#AEBED4" }}>Company, tax, and trade details build buyer trust.</div></div></div>
            <div className="lx-feat"><div className="fi"><Globe size={18} color="#fff" /></div><div><b style={{ fontFamily: "Sora" }}>Trade in 40+ countries</b><div style={{ fontSize: 13, color: "#AEBED4" }}>Live FOB/CIF pricing and lane-by-lane compliance.</div></div></div>
            <div className="lx-feat"><div className="fi"><ShieldCheck size={18} color="#fff" /></div><div><b style={{ fontFamily: "Sora" }}>Secure & compliant</b><div style={{ fontSize: 13, color: "#AEBED4" }}>Document checklists and escrow on confirmation.</div></div></div>
          </div>
          <div style={{ position: "relative", zIndex: 2, fontSize: 12, color: "#8FA2BC" }}>© Lunexim · global trade desk</div>
        </div>

        <div className="lx-auth-form" style={{ justifyContent: "flex-start" }}>
          <div style={{ maxWidth: 520, width: "100%", margin: "0 auto", padding: "10px 0" }}>
            <h2 style={{ fontSize: 26 }}>Create your business account</h2>
            <p style={{ color: "var(--mut)", fontSize: 14, margin: "6px 0 4px" }}>Tell us about your company. Verified details help you trade with trust.</p>

            <Sec icon={<User size={16} />} t="Account & role" s="Who you are and how you'll trade" />
            <div className="lx-field"><label>I'm registering as</label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                {[["importer", <ShoppingBag size={16} />, "Buy / Import"], ["exporter", <Store size={16} />, "Sell / Export"], ["both", <Globe size={16} />, "Both"]].map(([r, ic, lbl]) => (
                  <button key={r} className={"lx-segb" + (f.role === r ? " on" : "")} style={{ padding: 13 }} onClick={() => setF({ ...f, role: r })}>
                    <div className="t" style={{ fontSize: 13.5 }}>{ic}{lbl}</div>
                  </button>
                ))}
              </div>
            </div>
            <div className="lx-2">
              <div className="lx-field"><label>Contact full name *</label><input className="lx-in" placeholder="Jordan Patel" value={f.contactName} onChange={set("contactName")} /></div>
              <div className="lx-field"><label>Job title *</label><input className="lx-in" placeholder="Procurement Manager" value={f.title} onChange={set("title")} /></div>
            </div>
            <div className="lx-field"><label>Business email *</label>
              <div style={{ position: "relative" }}><Mail size={16} color="var(--mut2)" style={{ position: "absolute", left: 14, top: 15 }} /><input className="lx-in" style={{ paddingLeft: 40 }} placeholder="you@company.com" value={f.email} onChange={set("email")} /></div>
            </div>
            <div className="lx-2">
              <div className="lx-field"><label>Phone *</label>
                <div style={{ position: "relative" }}><Phone size={16} color="var(--mut2)" style={{ position: "absolute", left: 14, top: 15 }} /><input className="lx-in" style={{ paddingLeft: 40 }} placeholder="+1 555 0100" value={f.phone} onChange={set("phone")} /></div>
              </div>
              <div className="lx-field"><label>Password *</label>
                <div style={{ position: "relative" }}><Lock size={16} color="var(--mut2)" style={{ position: "absolute", left: 14, top: 15 }} /><input className="lx-in" style={{ paddingLeft: 40 }} type="password" placeholder="Min 4 characters" value={f.password} onChange={set("password")} /></div>
              </div>
            </div>

            <Sec icon={<Building2 size={16} />} t="Company details" s="Your registered business" />
            <div className="lx-2">
              <div className="lx-field"><label>Legal company name *</label><input className="lx-in" placeholder="Harbor Trade Pvt Ltd" value={f.legalName} onChange={set("legalName")} /></div>
              <div className="lx-field"><label>Trading / brand name</label><input className="lx-in" placeholder="Harbor" value={f.tradeName} onChange={set("tradeName")} /></div>
            </div>
            <div className="lx-2">
              <div className="lx-field"><label>Business type</label><select className="lx-in" value={f.entity} onChange={set("entity")}>{ENTITY.map((x) => <option key={x}>{x}</option>)}</select></div>
              <div className="lx-field"><label>Year established</label><input className="lx-in" type="number" placeholder="2015" value={f.established} onChange={set("established")} /></div>
            </div>
            <div className="lx-2">
              <div className="lx-field"><label>Company size</label><select className="lx-in" value={f.employees} onChange={set("employees")}>{EMP.map((x) => <option key={x}>{x} employees</option>)}</select></div>
              <div className="lx-field"><label>Website</label><input className="lx-in" placeholder="https://" value={f.website} onChange={set("website")} /></div>
            </div>

            <Sec icon={<FileText size={16} />} t="Registration & tax" s="Identifiers used on trade documents" />
            <div className="lx-2">
              <div className="lx-field"><label>Business reg. / incorporation no.</label><input className="lx-in" placeholder="CIN / company no." value={f.regNo} onChange={set("regNo")} /></div>
              <div className="lx-field"><label>Import-Export code (IEC / EORI)</label><input className="lx-in" placeholder="If you have one" value={f.iecEori} onChange={set("iecEori")} /></div>
            </div>
            <div className="lx-2">
              <div className="lx-field"><label>Tax ID type</label><select className="lx-in" value={f.taxType} onChange={set("taxType")}>{TAXT.map((x) => <option key={x}>{x}</option>)}</select></div>
              <div className="lx-field"><label>Tax ID number</label><input className="lx-in" placeholder="VAT / GST / EIN / TIN" value={f.taxNo} onChange={set("taxNo")} /></div>
            </div>

            <Sec icon={<MapPin size={16} />} t="Registered address" />
            <div className="lx-field"><label>Street address</label><input className="lx-in" placeholder="Building, street" value={f.street} onChange={set("street")} /></div>
            <div className="lx-2">
              <div className="lx-field"><label>City *</label><input className="lx-in" placeholder="Mumbai" value={f.city} onChange={set("city")} /></div>
              <div className="lx-field"><label>State / province</label><input className="lx-in" placeholder="Maharashtra" value={f.state} onChange={set("state")} /></div>
            </div>
            <div className="lx-2">
              <div className="lx-field"><label>Postal code</label><input className="lx-in" placeholder="400001" value={f.postal} onChange={set("postal")} /></div>
              <div className="lx-field"><label>Country *</label><select className="lx-in" value={f.country} onChange={set("country")}>{COUNTRIES.map((c) => <option key={c[0]} value={c[0]}>{c[2]} {c[1]}</option>)}</select></div>
            </div>

            <Sec icon={<Ship size={16} />} t="Trade profile" s="What you trade and at what scale" />
            <div className="lx-field"><label>Primary product categories</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {CATS.map((c) => (
                  <button key={c.id} onClick={() => toggleCat(c.id)} className={"lx-chip" + (f.cats.includes(c.id) ? " on" : "")} style={{ padding: "7px 13px 7px 7px" }}>
                    <span className="e" style={{ width: 24, height: 24, fontSize: 13 }}>{c.emoji}</span>{c.short}
                  </button>
                ))}
              </div>
            </div>
            <div className="lx-2">
              <div className="lx-field"><label>Main target markets</label><input className="lx-in" placeholder="e.g. EU, USA, GCC" value={f.markets} onChange={set("markets")} /></div>
              <div className="lx-field"><label>Est. annual trade volume</label><select className="lx-in" value={f.volume} onChange={set("volume")}>{VOL.map((x) => <option key={x}>{x}</option>)}</select></div>
            </div>
            <div className="lx-field"><label>Certifications (optional)</label><input className="lx-in" placeholder="ISO 9001, HACCP, CE, GOTS…" value={f.certs} onChange={set("certs")} /></div>

            <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13, color: "var(--mut)", margin: "16px 0 18px", cursor: "pointer" }}>
              <input type="checkbox" checked={f.terms} onChange={(e) => setF({ ...f, terms: e.target.checked })} style={{ marginTop: 2, accentColor: "var(--blue)", width: 16, height: 16 }} />
              <span>I confirm the above is accurate and agree to Lunexim's Terms of Trade and Privacy Policy.</span>
            </label>
            <button className="lx-btn" style={{ width: "100%" }} disabled={!valid || sending} onClick={submit}>
              {sending ? "Creating…" : "Create business account"} <ArrowRight size={17} />
            </button>
            <div style={{ textAlign: "center", fontSize: 13, color: "var(--mut2)", marginTop: 14 }}>Already registered? <span className="grad" style={{ fontWeight: 700, cursor: "pointer" }}>Sign in</span></div>
            <div style={{ textAlign: "center", fontSize: 11.5, color: "var(--mut2)", marginTop: 10 }}>* required</div>
          </div>
        </div>
      </div>
    </div>
  );
}

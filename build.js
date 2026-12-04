#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const ROOT = __dirname;

try {
  execSync("npx @tailwindcss/cli -i ./src/client.css -o ./assets/css/client.css --minify", {
    cwd: ROOT,
    stdio: "inherit",
  });
} catch (err) {
  console.error("Tailwind build failed");
  process.exit(1);
}
const SITE_URL = process.env.SITE_URL || "https://towing.dottscale.com";
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf-8");

function prettyPath(outFile) {
  if (!outFile || outFile === "index.html") return "";
  return outFile.replace(/\.html$/i, "");
}

function stripHtmlHrefs(html) {
  return html.replace(/\b(href|action)=(["'])([^"']+)\2/g, (full, attr, quote, url) => {
    if (/^(https?:|mailto:|tel:|#|\/\/|assets\/)/i.test(url)) return full;
    if (!/\.html$/i.test(url)) return full;
    let next = url.replace(/\.html$/i, "");
    if (next === "index" || next === "/index") next = "/";
    else if (!next.startsWith("/")) next = "/" + next;
    return `${attr}=${quote}${next}${quote}`;
  });
}

const headTpl = read("partials/head.html");
const header = read("partials/header.html");
const footer = read("partials/footer.html");

function cssLinks(files) {
  return files.map((f) => `<link rel="stylesheet" href="assets/css/${f}">`).join("\n");
}
function jsTags(files) {
  return files.map((f) => `<script src="assets/js/${f}" defer></script>`).join("\n");
}

const CORE_CSS = [
  "styles.css",
  "frontend-lite.min.css",
  "post-7.css",
  "style.css",
  "pticons.css",
  "main.css",
  "animations.min.css",
  "post-73.css",
  "post-80.css",
  "widget-icon-list.min.css",
  "client.css",
];

const CORE_JS = ["jquery.min.js", "scripts.js"];

const HOME_ELEMENTOR_BOOT = `<script>
window.elementorFrontendConfig={"environmentMode":{"edit":false,"wpPreview":false,"isScriptDebug":false},"is_rtl":false,"breakpoints":{"xs":0,"sm":480,"md":768,"lg":1025,"xl":1440,"xxl":1600},"responsive":{"breakpoints":{"mobile":{"label":"Mobile Portrait","value":767,"default_value":767,"direction":"max","is_enabled":true},"tablet":{"label":"Tablet Portrait","value":1024,"default_value":1024,"direction":"max","is_enabled":true}}},"version":"3.20.1","is_static":false,"experimentalFeatures":{"e_optimized_assets_loading":true,"e_optimized_css_loading":true,"container":true,"e_swiper_latest":true},"urls":{"assets":"/assets/"},"swiperClass":"swiper","settings":{"page":[],"editorPreferences":[]},"kit":{"active_breakpoints":["viewport_mobile","viewport_tablet"]},"post":{"id":28,"title":"Home","excerpt":"","featuredImage":false}};
</script>
<script src="assets/js/webpack.runtime.min.js" defer></script>
<script src="assets/js/frontend-modules.min.js" defer></script>
<script src="assets/js/waypoints.min.js" defer></script>
<script src="assets/js/frontend.min.js" defer></script>
<script src="assets/js/swiper.min.js" defer></script>
<script src="assets/js/slider.js" defer></script>
<script src="assets/js/services.js" defer></script>
<script src="assets/js/icon-box.js" defer></script>
<script src="assets/js/jquery-numerator.min.js" defer></script>
<script src="assets/js/testimonials.js" defer></script>
<script src="assets/js/progress-bar.js" defer></script>
<script src="assets/js/brands.js" defer></script>
<script src="assets/js/blog.js" defer></script>`;

const ASSET_PROFILES = {
  home: {
    css: [
      ...CORE_CSS,
      "swiper.min.css",
      "elementor-pro-frontend-lite.min.css",
      "post-28.css",
      "post-26.css",
      "post-30.css",
      "post-30-home.css",
      "widgets.css",
      "widget-icon-box.min.css",
    ],
    js: [...CORE_JS],
    jsExtra: HOME_ELEMENTOR_BOOT,
  },
  services: {
    css: [...CORE_CSS, "post-32.css", "widgets.css"],
    js: [...CORE_JS],
  },
  service: {
    css: [...CORE_CSS, "post-518.css"],
    js: [...CORE_JS],
  },
  content: {
    css: [...CORE_CSS, "post-36.css", "post-30.css"],
    js: [...CORE_JS],
  },
  simple: {
    css: [...CORE_CSS],
    js: [...CORE_JS],
  },
};

function resolveAssets(page) {
  const profile = page.assets || inferAssets(page.file);
  const pack = ASSET_PROFILES[profile] || ASSET_PROFILES.simple;
  return {
    profile,
    page_css: cssLinks(pack.css),
    page_js: `${jsTags(pack.js)}\n${pack.jsExtra || ""}`,
  };
}

function inferAssets(file) {
  if (file === "home.html") return "home";
  if (file === "services.html" || file === "single-service.html") return "services";
  if (
    file === "about-us.html" ||
    file === "contact.html" ||
    file === "faq.html" ||
    file === "service-areas.html" ||
    file === "blogs.html"
  ) {
    return "content";
  }
  if (file.startsWith("service-")) return "service";
  return "simple";
}

const orgLd = {
  "@context": "https://schema.org",
  "@type": "TowingBusiness",
  "@id": `${SITE_URL}/#organization`,
  name: "Affordable Towing & Roadside Service",
  url: SITE_URL,
  telephone: ["+19165842874", "+19167109706"],
  image: `${SITE_URL}/assets/images/atr-logo.jpg`,
  address: {
    "@type": "PostalAddress",
    streetAddress: "7000 Franklin Blvd Unit 195",
    addressLocality: "Sacramento",
    addressRegion: "CA",
    postalCode: "95823",
    addressCountry: "US",
  },
  openingHours: "Mo-Su 06:00-21:00",
  areaServed: ["Elk Grove", "Sacramento", "Galt", "Natomas", "Davis"],
  priceRange: "Free estimates",
  paymentAccepted: "Cash, Credit Card, Debit Card, All major payment types",
};

const basePages = [
  {
    file: "home.html",
    out: "index.html",
    pageId: 28,
    title: "Affordable Towing & Roadside Service | Sacramento CA",
    description:
      "Local towing and roadside help in Sacramento, Elk Grove, Galt, Natomas, and Davis. Car, motorcycle, EV, light-duty and medium-duty towing. Free estimates. Hours 6 AM–9 PM.",
    og_image: "assets/images/atr-hero-1.jpg",
    preload: "assets/images/atr-hero-1.jpg",
  },
  {
    file: "about-us.html",
    out: "about-us.html",
    pageId: 30,
    title: "About Us | Affordable Towing & Roadside Service Sacramento",
    description:
      "Learn about Affordable Towing & Roadside Service in Sacramento, CA. Discover our towing and roadside assistance services, operating hours, and service areas.",
    og_image: "assets/images/atr-flatbed-classic.jpg",
    preload: "assets/images/atr-flatbed-classic.jpg",
    faqSchema: {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "Where is Affordable Towing & Roadside Service located?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Our business is located at 7000 Franklin Blvd Unit 195, Sacramento, CA 95823, USA.",
          },
        },
        {
          "@type": "Question",
          name: "How long have you been providing towing and roadside services?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "We have two years of experience in the towing and roadside service field.",
          },
        },
        {
          "@type": "Question",
          name: "What services do you offer?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "We offer car towing, motorcycle towing, EV towing, light-duty towing, medium-duty towing, battery replacement assistance, jump starts, fuel delivery, tire changes, and vehicle lockout assistance.",
          },
        },
        {
          "@type": "Question",
          name: "Which areas do you serve?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Our primary service areas include Sacramento, Elk Grove, Galt, Natomas, Davis, and surrounding communities.",
          },
        },
        {
          "@type": "Question",
          name: "What are your operating hours?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Our operating hours are 6:00 AM to 9:00 PM.",
          },
        },
        {
          "@type": "Question",
          name: "Do you provide free estimates?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Contact us with your vehicle details, location, and service requirements to request a free estimate.",
          },
        },
        {
          "@type": "Question",
          name: "Which payment methods do you accept?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "We accept all types of payment methods.",
          },
        },
      ],
    },
  },
  {
    file: "services.html",
    out: "services.html",
    pageId: 32,
    title: "Towing Services | Affordable Towing Sacramento",
    description:
      "Car towing, motorcycle towing, EV towing, light-duty and medium-duty towing, plus battery, jump start, fuel, tire change, and lockout.",
    og_image: "assets/images/atr-medium-duty-van.jpg",
    preload: "assets/images/atr-medium-duty-van.jpg",
  },
  {
    file: "single-service.html",
    out: "single-service.html",
    pageId: 518,
    title: "Car Towing | Affordable Towing Sacramento",
    description: "Flatbed car towing in Sacramento and nearby cities. Free estimates. Call (916) 584-2874.",
    og_image: "assets/images/atr-car-range-rover.jpg",
    preload: "assets/images/atr-car-range-rover.jpg",
  },
  {
    file: "contact.html",
    out: "contact.html",
    pageId: 36,
    title: "Contact Affordable Towing & Roadside Service | Sacramento",
    description:
      "Contact Affordable Towing & Roadside Service in Sacramento, CA. Call for towing, roadside assistance, or a free estimate.",
    og_image: "assets/images/atr-hero-1.jpg",
    preload: "assets/images/atr-hero-1.jpg",
    faqSchema: {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "How can I contact Affordable Towing & Roadside Service?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "You can call us at (916) 584-2874 or (916) 710-9706 to discuss your towing or roadside assistance needs.",
          },
        },
        {
          "@type": "Question",
          name: "What are your operating hours?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Our operating hours are 6:00 AM to 9:00 PM.",
          },
        },
        {
          "@type": "Question",
          name: "Do you provide free estimates?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Contact us with your vehicle details, location, and service requirements to request a free estimate.",
          },
        },
        {
          "@type": "Question",
          name: "Which areas do you serve?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "We serve Sacramento, Elk Grove, Galt, Natomas, Davis, and surrounding areas.",
          },
        },
        {
          "@type": "Question",
          name: "What towing and roadside services do you offer?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Our services include car towing, motorcycle towing, EV towing, light-duty towing, medium-duty towing, battery replacement, jump starts, fuel delivery, tire changes, and vehicle lockout assistance.",
          },
        },
        {
          "@type": "Question",
          name: "Where is your business located?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Our business address is 7000 Franklin Blvd Unit 195, Sacramento, CA 95823, USA.",
          },
        },
        {
          "@type": "Question",
          name: "Which payment methods do you accept?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "We accept all types of payment methods.",
          },
        },
      ],
    },
  },
  {
    file: "page-404.html",
    out: "page-404.html",
    pageId: 565,
    title: "Page Not Found | Affordable Towing",
    description: "Page not found. Return to Affordable Towing homepage.",
    og_image: "assets/images/atr-logo.jpg",
    preload: "",
    robots: "noindex, follow",
  },
  {
    file: "privacy-policy.html",
    out: "privacy-policy.html",
    pageId: 36,
    title: "Privacy Policy | Affordable Towing Sacramento",
    description:
      "Privacy policy for Affordable Towing & Roadside Service in Sacramento, CA. How we collect and use customer information.",
    og_image: "assets/images/atr-logo.jpg",
    preload: "",
  },
  {
    file: "terms-of-use.html",
    out: "terms-of-use.html",
    pageId: 36,
    title: "Terms of Use | Affordable Towing Sacramento",
    description:
      "Terms of use for Affordable Towing & Roadside Service website and towing services in Sacramento and nearby areas.",
    og_image: "assets/images/atr-logo.jpg",
    preload: "",
  },
  {
    file: "sitemap.html",
    out: "sitemap.html",
    pageId: 36,
    title: "Sitemap | Affordable Towing Sacramento",
    description:
      "Sitemap for Affordable Towing & Roadside Service — home, about, services, contact, and legal pages.",
    og_image: "assets/images/atr-logo.jpg",
    preload: "",
  },
  {
    file: "service-areas.html",
    out: "service-areas.html",
    pageId: 36,
    title: "Service Areas | Affordable Towing Sacramento",
    description:
      "Towing and roadside service areas: Sacramento, Elk Grove, Galt, Natomas, Davis, and nearby.",
    og_image: "assets/images/atr-logo.jpg",
    preload: "",
  },
  {
    file: "blogs.html",
    out: "blogs.html",
    pageId: 36,
    title: "Blogs | Affordable Towing Sacramento",
    description:
      "Towing tips and roadside guides from Affordable Towing & Roadside Service in Sacramento.",
    og_image: "assets/images/atr-logo.jpg",
    preload: "",
  },
  {
    file: "faq.html",
    out: "faq.html",
    pageId: 36,
    title: "FAQs | Affordable Towing Sacramento",
    description:
      "Frequently asked questions about towing, roadside assistance, hours, areas, and estimates in Sacramento.",
    og_image: "assets/images/atr-hero-2.jpg",
    preload: "assets/images/atr-hero-2.jpg",
    faqSchema: {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "What areas do you cover?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "We serve Sacramento, Elk Grove, Galt, Natomas, Davis, and nearby areas.",
          },
        },
        {
          "@type": "Question",
          name: "What are your hours?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "We are available 6:00 AM – 9:00 PM, seven days a week.",
          },
        },
        {
          "@type": "Question",
          name: "Do you give free estimates?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Call or message us with your location and vehicle details for a free estimate before we dispatch.",
          },
        },
        {
          "@type": "Question",
          name: "What services do you offer?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Car towing, motorcycle towing, EV towing, light-duty and medium-duty towing, plus roadside help like jump starts, fuel delivery, tire changes, and lockouts.",
          },
        },
        {
          "@type": "Question",
          name: "How do I get an appointment or request a tow?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Call (916) 584-2874 or (916) 710-9706, email info@affordabletowingroadside.com, or use our contact form. Share your pickup location, destination, and vehicle type.",
          },
        },
        {
          "@type": "Question",
          name: "What is your towing process?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "You call or book → we confirm location and quote → a truck is dispatched → we secure your vehicle on a flatbed when needed → we deliver to your shop, home, or destination.",
          },
        },
        {
          "@type": "Question",
          name: "What about delivery and follow-up?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "We drop off where you request and confirm the job is complete. If you need another tow or roadside call later the same day, just contact us again.",
          },
        },
        {
          "@type": "Question",
          name: "Can you tow electric vehicles?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. Contact us with your electric vehicle's make, model, and location so we can discuss transportation options.",
          },
        },
        {
          "@type": "Question",
          name: "Where are you located?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "7000 Franklin Blvd Unit 195, Sacramento, CA 95823.",
          },
        },
        {
          "@type": "Question",
          name: "What payment types do you accept?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "We believe in free estimates and accept cash plus major payment types discussed when you book.",
          },
        },
      ],
    },
  },
];

const serviceMeta = [
  ["service-light-medium-duty-towing.html", "Light & Medium Duty Truck Towing", "atr-medium-duty-van.jpg", "service-light-medium-duty-towing.html"],
  ["service-tire-change-service.html", "Tire Change Service", "atr-equipment-forklift.jpg", "tire-change-service.html"],
  ["service-vehicle-lockout-assistance.html", "Vehicle Lockout Assistance", "atr-equipment-forklift.jpg", "vehicle-lockout-assistance.html"],
].map(([file, title, img, out]) => ({
  file,
  out,
  pageId: 518,
  title: `${title} | Affordable Towing Sacramento`,
  description: `${title} in Sacramento, Elk Grove, Galt, Natomas, and Davis. Free estimates. Hours 6 AM–9 PM. Call (916) 584-2874.`,
  og_image: `assets/images/${img}`,
  preload: `assets/images/${img}`,
}));

function roadsideSvcPage({ file, out, title, description, img, name, serviceType, urlPath, faqs }) {
  return {
    file,
    out,
    pageId: 518,
    title,
    description,
    og_image: `assets/images/${img}`,
    preload: `assets/images/${img}`,
    serviceSchema: {
      "@type": "Service",
      name,
      serviceType,
      provider: { "@id": `${SITE_URL}/#organization` },
      areaServed: ["Sacramento", "Elk Grove", "Galt", "Natomas", "Davis"],
      url: `${SITE_URL}/${urlPath}`,
      description,
    },
    faqSchema: {
      "@type": "FAQPage",
      mainEntity: faqs.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
  };
}

const batteryPage = roadsideSvcPage({
  file: "service-battery-replacement.html",
  out: "battery-replacement.html",
  title: "Car Battery Replacement Sacramento, CA | Free Estimates",
  description:
    "Need car battery replacement in Sacramento, CA? Contact Affordable Towing & Roadside Service for roadside battery assistance and a free estimate.",
  img: "atr-equipment-forklift.jpg",
  name: "Car Battery Replacement Sacramento",
  serviceType: "Car Battery Replacement",
  urlPath: "battery-replacement",
  faqs: [
    ["Do you provide car battery replacement in Sacramento, CA?", "Yes. We offer car battery replacement assistance in Sacramento and nearby service areas, including Elk Grove, Galt, Natomas, and Davis. Contact us to confirm availability for your location."],
    ["How much does car battery replacement cost in Sacramento?", "The cost depends on your vehicle, battery requirements, and service location. Contact us for a free estimate. We do not publish fixed prices."],
    ["How do I know if my car battery needs replacement?", "Common signs include slow engine cranking, clicking sounds when starting, dim dashboard lights, and repeated starting problems. These symptoms can have other causes, so the battery condition should be checked."],
    ["Can a dead car battery be jump-started instead of replaced?", "Sometimes. If the battery is discharged but still functional, a jump start may help. If the battery is damaged or unable to hold a charge, replacement may be necessary."],
    ["What information should I provide when requesting battery assistance?", "Please share your vehicle's make, model, current location, and the symptoms you're experiencing. This helps us understand your requirements."],
    ["Which areas do you cover for battery replacement assistance?", "We serve Sacramento, Elk Grove, Galt, Natomas, Davis, and surrounding areas. Contact us to confirm service availability."],
    ["How can I request battery replacement assistance?", "Call us at (916) 584-2874 or (916) 710-9706 to discuss your battery problem and request a free estimate."],
  ],
});

const jumpPage = roadsideSvcPage({
  file: "service-jump-start-service.html",
  out: "jump-start-service.html",
  title: "Jump Start Service Sacramento, CA | Free Estimates",
  description:
    "Need a jump start in Sacramento, CA? Contact Affordable Towing & Roadside Service for vehicle jump start assistance and a free estimate.",
  img: "atr-hero-3.jpg",
  name: "Jump Start Service Sacramento",
  serviceType: "Jump Start Service",
  urlPath: "jump-start-service",
  faqs: [
    ["Do you provide jump start service in Sacramento, CA?", "Yes. We provide jump start assistance in Sacramento, Elk Grove, Galt, Natomas, Davis, and surrounding areas. Contact us to confirm availability for your location."],
    ["How much does a car jump start cost in Sacramento?", "The cost depends on your vehicle, location, and service requirements. Contact us for a free estimate. We do not publish fixed prices."],
    ["Can a jump start fix a completely dead car battery?", "A jump start may help if the battery is discharged but still functional. A damaged or failing battery may require replacement instead."],
    ["Why won't my car start even though the lights are working?", "A vehicle may have enough battery power to operate lights but not enough to start the engine. Other electrical or mechanical issues can also cause starting problems."],
    ["What information should I provide when requesting a jump start?", "Provide your current location, vehicle make and model, and a brief description of the starting problem."],
    ["Can I request jump start assistance at my home or parking lot?", "Contact us with your exact location and vehicle details to discuss service availability."],
    ["How can I request a jump start?", "Call (916) 584-2874 or (916) 710-9706 to discuss your vehicle's issue and request a free estimate."],
  ],
});

const fuelPage = roadsideSvcPage({
  file: "service-fuel-delivery.html",
  out: "fuel-delivery.html",
  title: "Fuel Delivery Sacramento, CA | Roadside Assistance",
  description:
    "Run out of gas in Sacramento, CA? Contact Affordable Towing & Roadside Service for roadside fuel delivery assistance and a free estimate.",
  img: "atr-hero-1.jpg",
  name: "Fuel Delivery Sacramento",
  serviceType: "Fuel Delivery",
  urlPath: "fuel-delivery",
  faqs: [
    ["Do you provide fuel delivery in Sacramento, CA?", "Yes. We provide roadside fuel delivery assistance in Sacramento, Elk Grove, Galt, Natomas, Davis, and surrounding areas. Contact us to confirm availability for your location."],
    ["How much does roadside fuel delivery cost in Sacramento?", "The cost depends on your location and fuel delivery requirements. Contact us for a free estimate. We do not publish fixed prices."],
    ["What should I do if my car runs out of gas?", "If it is safe to do so, move your vehicle away from moving traffic and switch on your hazard lights. Contact us and provide your exact location and vehicle details."],
    ["What information do I need to provide when requesting fuel delivery?", "Share your current location, vehicle make and model, and the type of fuel your vehicle requires."],
    ["Can I request fuel delivery if my car is parked at home or in a parking lot?", "Contact us with your location and requirements to discuss service availability."],
    ["Which areas do you cover for fuel delivery?", "We serve Sacramento, Elk Grove, Galt, Natomas, Davis, and surrounding areas. Contact us to confirm availability."],
    ["How can I request roadside fuel delivery?", "Call (916) 584-2874 or (916) 710-9706 to discuss your situation and request a free estimate."],
  ],
});

const roadsidePage = {
  file: "service-roadside-assistance.html",
  out: "roadside-assistance.html",
  pageId: 518,
  title: "Roadside Assistance Sacramento, CA | Free Estimates",
  description:
    "Need roadside assistance in Sacramento, CA? Get help with jump starts, battery replacement, fuel delivery, tire changes, and vehicle lockouts. Call for a free estimate.",
  og_image: "assets/images/atr-hero-3.jpg",
  preload: "assets/images/atr-hero-3.jpg",
  serviceSchema: {
    "@type": "Service",
    name: "Roadside Assistance Sacramento",
    serviceType: "Roadside Assistance",
    provider: { "@id": `${SITE_URL}/#organization` },
    areaServed: ["Sacramento", "Elk Grove", "Galt", "Natomas", "Davis"],
    url: `${SITE_URL}/roadside-assistance`,
    description:
      "Roadside assistance in Sacramento, CA and nearby areas including jump starts, battery replacement, fuel delivery, tire changes, and lockouts. Free estimates. Hours 6:00 AM–9:00 PM.",
  },
  faqSchema: {
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Do you provide roadside assistance in Sacramento, CA?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. We provide roadside assistance in Sacramento and nearby service areas, including Elk Grove, Galt, Natomas, and Davis. Contact us to confirm availability for your location.",
        },
      },
      {
        "@type": "Question",
        name: "What roadside assistance services do you offer?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Our roadside assistance services include battery replacement, jump starts, fuel delivery, tire changes, and vehicle lockout assistance.",
        },
      },
      {
        "@type": "Question",
        name: "How much does roadside assistance cost in Sacramento?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "The cost depends on the type of assistance required, your location, and vehicle details. Contact us for a free estimate. We do not publish fixed prices.",
        },
      },
      {
        "@type": "Question",
        name: "Do you offer jump start services?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. We provide jump start assistance for drivers experiencing vehicle battery problems. Contact us to discuss your vehicle and location.",
        },
      },
      {
        "@type": "Question",
        name: "Can I request fuel delivery if my car runs out of gas?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Contact us to discuss fuel delivery assistance at your location.",
        },
      },
      {
        "@type": "Question",
        name: "What are your roadside assistance operating hours?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Our operating hours are 6:00 AM to 9:00 PM.",
        },
      },
      {
        "@type": "Question",
        name: "How can I request roadside assistance?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Call us at (916) 584-2874 or (916) 710-9706. Explain your vehicle problem and location to request a free estimate.",
        },
      },
    ],
  },
};

const motorcyclePage = {
  file: "service-motorcycle-towing.html",
  out: "motorcycle-towing.html",
  pageId: 518,
  title: "Motorcycle Towing Sacramento, CA | Free Estimates",
  description:
    "Need motorcycle towing in Sacramento, CA? Contact Affordable Towing & Roadside Service for motorcycle towing and a free estimate.",
  og_image: "assets/images/atr-motorcycle.jpg",
  preload: "assets/images/atr-motorcycle.jpg",
  serviceSchema: {
    "@type": "Service",
    name: "Motorcycle Towing Sacramento",
    serviceType: "Motorcycle Towing",
    provider: { "@id": `${SITE_URL}/#organization` },
    areaServed: ["Sacramento", "Elk Grove", "Galt", "Natomas", "Davis"],
    url: `${SITE_URL}/motorcycle-towing`,
    description:
      "Motorcycle towing in Sacramento, CA and nearby areas. Free estimates. Hours 6:00 AM–9:00 PM.",
  },
  faqSchema: {
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Do you provide motorcycle towing in Sacramento, CA?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. We provide motorcycle towing in Sacramento and nearby service areas, including Elk Grove, Galt, Natomas, and Davis. Contact us to confirm availability for your location.",
        },
      },
      {
        "@type": "Question",
        name: "How much does motorcycle towing cost in Sacramento?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "The cost depends on factors such as the motorcycle, pickup location, destination, and transportation requirements. Contact us for a free estimate. We do not publish fixed prices.",
        },
      },
      {
        "@type": "Question",
        name: "Do you offer free motorcycle towing estimates?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Contact us with your motorcycle and location details to request a free estimate.",
        },
      },
    ],
  },
};

const mediumDutyPage = {
  file: "service-medium-duty-towing.html",
  out: "medium-duty-towing.html",
  pageId: 518,
  title: "Medium-Duty Towing Sacramento, CA | Free Estimates",
  description:
    "Need medium-duty towing in Sacramento, CA? Contact Affordable Towing & Roadside Service to discuss your vehicle towing needs and request a free estimate.",
  og_image: "assets/images/atr-medium-duty-van.jpg",
  preload: "assets/images/atr-medium-duty-van.jpg",
  serviceSchema: {
    "@type": "Service",
    name: "Medium Duty Towing Sacramento",
    serviceType: "Medium-Duty Towing",
    provider: { "@id": `${SITE_URL}/#organization` },
    areaServed: ["Sacramento", "Elk Grove", "Galt", "Natomas", "Davis"],
    url: `${SITE_URL}/medium-duty-towing`,
    description:
      "Medium-duty towing in Sacramento, CA and nearby areas. Free estimates. Hours 6:00 AM–9:00 PM.",
  },
  faqSchema: {
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "What is medium-duty towing?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Medium-duty towing generally involves transporting vehicles larger than standard passenger cars, such as eligible box trucks, delivery trucks, and certain utility vehicles.",
        },
      },
      {
        "@type": "Question",
        name: "Do you provide medium-duty towing in Sacramento, CA?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. We offer medium-duty towing in Sacramento and nearby service areas, including Elk Grove, Galt, Natomas, and Davis. Contact us to confirm availability for your location and vehicle.",
        },
      },
      {
        "@type": "Question",
        name: "How much does medium-duty towing cost in Sacramento?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "The cost depends on factors such as vehicle size, weight, pickup location, destination, and towing requirements. Contact us for a free estimate. We do not publish fixed prices.",
        },
      },
      {
        "@type": "Question",
        name: "Do you offer free medium-duty towing estimates?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Contact us with your vehicle and location details to request a free estimate.",
        },
      },
    ],
  },
};

const lightDutyPage = {
  file: "service-light-duty-towing.html",
  out: "light-duty-towing.html",
  pageId: 518,
  title: "Light-Duty Towing Sacramento, CA | Free Estimates",
  description:
    "Need light-duty towing in Sacramento, CA? Contact Affordable Towing & Roadside Service for light-duty vehicle towing and a free estimate.",
  og_image: "assets/images/atr-car-range-rover.jpg",
  preload: "assets/images/atr-car-range-rover.jpg",
  serviceSchema: {
    "@type": "Service",
    name: "Light Duty Towing Sacramento",
    serviceType: "Light-Duty Towing",
    provider: { "@id": `${SITE_URL}/#organization` },
    areaServed: ["Sacramento", "Elk Grove", "Galt", "Natomas", "Davis"],
    url: `${SITE_URL}/light-duty-towing`,
    description:
      "Light-duty towing in Sacramento, CA and nearby areas. Free estimates. Hours 6:00 AM–9:00 PM.",
  },
  faqSchema: {
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "What is light-duty towing?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Light-duty towing generally involves transporting smaller vehicles such as passenger cars, SUVs, and eligible small pickup trucks.",
        },
      },
      {
        "@type": "Question",
        name: "Do you provide light-duty towing in Sacramento, CA?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. We offer light-duty towing in Sacramento and nearby service areas, including Elk Grove, Galt, Natomas, and Davis. Contact us to confirm availability for your location.",
        },
      },
      {
        "@type": "Question",
        name: "How much does light-duty towing cost in Sacramento?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "The cost depends on factors such as vehicle size, pickup location, destination, and towing requirements. Contact us for a free estimate. We do not publish fixed prices.",
        },
      },
      {
        "@type": "Question",
        name: "Do you offer free light-duty towing estimates?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Contact us with your vehicle and location details to request a free estimate.",
        },
      },
    ],
  },
};

const evTowingPage = {
  file: "service-electric-vehicle-towing.html",
  out: "ev-towing.html",
  pageId: 518,
  title: "EV Towing Sacramento, CA | Electric Vehicle Towing",
  description:
    "Need EV towing in Sacramento, CA? Contact Affordable Towing & Roadside Service to discuss your electric vehicle towing needs and request a free estimate.",
  og_image: "assets/images/atr-ev-tesla-y.jpg",
  preload: "assets/images/atr-ev-tesla-y.jpg",
  serviceSchema: {
    "@type": "Service",
    name: "EV Towing Sacramento",
    serviceType: "Electric Vehicle Towing",
    provider: { "@id": `${SITE_URL}/#organization` },
    areaServed: ["Sacramento", "Elk Grove", "Galt", "Natomas", "Davis"],
    url: `${SITE_URL}/ev-towing`,
    description:
      "EV towing in Sacramento, CA and nearby areas. Free estimates. Hours 6:00 AM–9:00 PM.",
  },
  faqSchema: {
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Do you provide EV towing in Sacramento, CA?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. We offer EV towing services in Sacramento and nearby service areas, including Elk Grove, Galt, Natomas, and Davis. Contact us to confirm availability for your location and vehicle.",
        },
      },
      {
        "@type": "Question",
        name: "How much does electric vehicle towing cost in Sacramento?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "The cost depends on factors such as your vehicle, pickup location, destination, and transportation requirements. Contact us for a free estimate. We do not publish fixed prices.",
        },
      },
      {
        "@type": "Question",
        name: "Can I request EV towing if my electric car runs out of charge?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. If your EV cannot continue because its battery is depleted, contact us to discuss transportation options.",
        },
      },
      {
        "@type": "Question",
        name: "Do you offer free EV towing estimates?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Contact us with your vehicle and location details to request a free estimate.",
        },
      },
    ],
  },
};

const carTowingPage = {
  file: "service-car-towing.html",
  out: "car-towing.html",
  pageId: 518,
  title: "Car Towing Sacramento, CA | Free Estimates",
  description:
    "Need car towing in Sacramento, CA? Contact Affordable Towing & Roadside Service for car towing and a free estimate. Call today.",
  og_image: "assets/images/atr-flatbed-classic.jpg",
  preload: "assets/images/atr-flatbed-classic.jpg",
  serviceSchema: {
    "@type": "Service",
    name: "Car Towing Sacramento",
    serviceType: "Car Towing",
    provider: { "@id": `${SITE_URL}/#organization` },
    areaServed: ["Sacramento", "Elk Grove", "Galt", "Natomas", "Davis"],
    url: `${SITE_URL}/car-towing`,
    description:
      "Car towing in Sacramento, CA and nearby areas. Free estimates. Hours 6:00 AM–9:00 PM.",
  },
  faqSchema: {
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Do you provide car towing in Sacramento, CA?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. We provide car towing in Sacramento and nearby service areas, including Elk Grove, Galt, Natomas, and Davis. Contact us to confirm availability for your location.",
        },
      },
      {
        "@type": "Question",
        name: "How much does car towing cost in Sacramento?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "The cost depends on factors such as your vehicle, pickup location, destination, and towing requirements. Contact us for a free estimate. We do not publish fixed prices.",
        },
      },
      {
        "@type": "Question",
        name: "Do you offer free car towing estimates?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Contact us with your vehicle and location details to request a free estimate.",
        },
      },
      {
        "@type": "Question",
        name: "What are your car towing service hours?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Our operating hours are 6:00 AM to 9:00 PM.",
        },
      },
    ],
  },
};

const PAGES = [
  ...basePages,
  motorcyclePage,
  mediumDutyPage,
  lightDutyPage,
  evTowingPage,
  carTowingPage,
  roadsidePage,
  batteryPage,
  jumpPage,
  fuelPage,
  ...serviceMeta,
];

if (!fs.existsSync(path.join(ROOT, "dist"))) fs.mkdirSync(path.join(ROOT, "dist"));
fs.cpSync(path.join(ROOT, "assets"), path.join(ROOT, "dist", "assets"), { recursive: true });
fs.copyFileSync(path.join(ROOT, "public", ".htaccess"), path.join(ROOT, "dist", ".htaccess"));

function fill(tpl, map) {
  let out = tpl;
  for (const [k, v] of Object.entries(map)) out = out.split(`{{${k}}}`).join(v == null ? "" : String(v));
  return out;
}

for (const page of PAGES) {
  const content = read(path.join("pages", page.file));
  const slug = prettyPath(page.out);
  const canonical = slug ? `${SITE_URL}/${slug}` : `${SITE_URL}/`;
  const ogImageAbs = page.og_image.startsWith("http") ? page.og_image : `${SITE_URL}/${page.og_image}`;
  const graph = [
    orgLd,
    {
      "@type":
        page.file === "about-us.html"
          ? "AboutPage"
          : page.file === "contact.html"
            ? "ContactPage"
            : "WebPage",
      url: canonical,
      name: page.title,
      description: page.description,
      primaryImageOfPage: { "@type": "ImageObject", url: ogImageAbs },
      breadcrumb: {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          ...(slug
            ? [
                {
                  "@type": "ListItem",
                  position: 2,
                  name: page.title.replace(/\s*\|.*$/, "").replace(/,.*/, ""),
                  item: canonical,
                },
              ]
            : []),
        ],
      },
    },
  ];
  if (page.serviceSchema) graph.push(page.serviceSchema);
  if (page.faqSchema) graph.push(page.faqSchema);
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  });

  const assets = resolveAssets(page);
  let pageHead = fill(headTpl, {
    title: page.title,
    description: page.description,
    canonical,
    og_title: page.title,
    og_description: page.description,
    og_image: ogImageAbs,
    json_ld: jsonLd,
    preload_image: page.preload
      ? `<link rel="preload" as="image" href="${page.preload}" fetchpriority="high">`
      : "",
    page_css: assets.page_css,
  });
  if (page.robots) {
    pageHead = pageHead.replace('content="index, follow"', `content="${page.robots}"`);
  }

  const pageFooter = fill(footer, {
    page_js: assets.page_js,
  });

  const html = stripHtmlHrefs(`<!DOCTYPE html>
<html lang="en">
<head>
${pageHead}
</head>
<body class="wp-singular page-template-default page wp-theme-cartow theme-cartow header-sticky elementor-kit-7 elementor-page elementor-page-${page.pageId}">
${header}
${content}
${pageFooter}
</body>
</html>
`);
  fs.writeFileSync(path.join(ROOT, "dist", page.out), html);
  console.log(`Built dist/${page.out} [${assets.profile}]`);
}

const sitemapUrls = PAGES.filter((p) => p.out !== "page-404.html").map((p) => {
  const slug = prettyPath(p.out);
  const loc = slug ? `${SITE_URL}/${slug}` : `${SITE_URL}/`;
  return `  <url>\n    <loc>${loc}</loc>\n  </url>`;
});
fs.writeFileSync(
  path.join(ROOT, "dist", "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.join("\n")}\n</urlset>\n`
);
console.log("Built dist/sitemap.xml");
fs.writeFileSync(
  path.join(ROOT, "dist", "robots.txt"),
  `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`
);
console.log("Built dist/robots.txt");
console.log("Copied dist/.htaccess");

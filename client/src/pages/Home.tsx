import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Tag, Image as ImageIcon } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import BorderGlow from "@/components/BorderGlow";

gsap.registerPlugin(ScrollTrigger);

const publicAsset = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;

const paperNoiseImage =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 240 240' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' seed='6' stitchTiles='stitch'/%3E%3CfeColorMatrix type='matrix' values='0 0 0 0 0.55 0 0 0 0 0.48 0 0 0 0 0.36 0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23n)'/%3E%3C/svg%3E\")";

const softSpring = { type: "spring", stiffness: 130, damping: 18, mass: 0.8 } as const;
const inViewViewport = { once: false, amount: 0.24 } as const;

type FaceContentContainerProps = {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
};

type TextContentProps = {
  content: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
};

// --- Mock Components ---
function FaceContentContainer({ children, className = "", style }: FaceContentContainerProps) {
  return (
    <div className={`relative w-full ${className}`} style={style}>
      {children}
    </div>
  );
}

function TextContent({ content, className = "", style }: TextContentProps) {
  if (typeof content === "string") {
    return (
      <div className={className} style={{ whiteSpace: "pre-wrap", ...style }}>
        {content}
      </div>
    );
  }
  return (
    <div className={className} style={style}>
      {content}
    </div>
  );
}

// --- Mock Data ---
const blocks = {
  instructionText: { content: "SELECT A TAPE TO BEGIN" },
  tapeALabel: { content: "TAPE A" },
  tapeASubLabel: { content: "STUDY & WORK LIFE" },
  tapeBLabel: { content: "TAPE B" },
  tapeBSubLabel: { content: "LIVING ARCHIVE" },
  tapeA: {
    header: "TAPE A",
    subHeader: "",
    intro: ""
  },
  tapeB: {
    header: "TAPE B",
    subHeader: "The side of me that lives in the margins — the archive of moments, textures, and quiet observations.",
    intro: "Tape A was about the system.\nTape B is about the person.\n\nIt's the collection of what I see when I'm not looking for data.\nThe grain of a photo, the rhythm of a street, the way light hits a building.\n\nThis is a living archive.\nA gallery of things that caught my eye and stayed there."
  },
  timelineData: {
    rows: [
      {
            id: "t1",
            year: "Sep 2018 – Jun 2022",
            location: "CANADA",
            title: "Learning how systems think.",
            subtitle: "Bachelor of Commerce, York University",
            details: "I started in business because I wanted to understand how organizations make decisions.\n\nAt York, I studied marketing, finance, organizational behavior, statistics, and consumer analytics. I learned to think in models, trade-offs, incentives, and constraints.\n\nBut the more I worked with numbers, the more I noticed what numbers often hide: assumptions about people.\n\nA market forecast assumes desire.\nA pricing model assumes value.\nA customer segment assumes identity.\nA decision tree assumes behavior.\n\nBusiness gave me structure.\nIt also made me curious about the humans inside that structure."
      },
      {
            id: "t2",
            year: "Jul 2021 – Sep 2021",
            location: "BANKING & FINANCE",
            title: "Seeing how trust is processed at scale.",
            subtitle: "Financial Assistant Intern, Agricultural Bank of China",
            details: "This was my first close encounter with a large institutional system.\n\nI supported personal finance and mortgage-related workflows, reviewed application materials, and helped organize process records. The work required patience, precision, and respect for rules, because small inconsistencies could create real consequences for real people.\n\nWhat stayed with me was not only the importance of accuracy, but the tension between efficiency and nuance.\n\nA well-designed process can protect people.\nA rigid process can also flatten them.\n\nThis experience taught me to look carefully at where systems help, where they fail, and where human judgment still matters."
      },
      {
            id: "t3",
            year: "Aug 2022 – Dec 2022",
            location: "TECHNOLOGY & MARKETS",
            title: "Understanding brands as cultural signals.",
            subtitle: "Marketing Intern, Nothing Technology",
            details: "At Nothing, I began to understand consumer technology as more than hardware, features, or campaigns.\n\nI supported user and market research for Southeast Asian markets, helped build consumer personas, and worked on influencer and localization-related projects. I looked at how different users responded to product language, visual identity, and cultural context.\n\nWhat interested me most was not simply growth.\n\nIt was the moment before adoption:\nwhen a person decides whether a product feels relevant, understandable, desirable, or “for someone like me.”\n\nThis experience made me more sensitive to how technology is received, not just how it is launched."
      },
      {
            id: "t4",
            year: "Sep 2023 – Nov 2024",
            location: "HONG KONG",
            title: "Turning toward human behavior.",
            subtitle: "M.A. in School & Community Psychology, The Hong Kong Polytechnic University",
            details: "Psychology felt like a turning point, but also like a return to something I had been circling for years.\n\nI moved from studying markets to studying people more directly: how they think, feel, adapt, trust, avoid, learn, and make meaning.\n\nMy training focused on behavioral analysis, research methods, psychological theory, and mixed-method inquiry. I learned to design studies, interpret qualitative and quantitative data, and question my own assumptions before drawing conclusions.\n\nPsychology gave me language for things I had already sensed:\n\nthat people are rarely irrational without reason;\nthat behavior often makes sense in context;\nand that good systems should be built with empathy, not just efficiency."
      },
      {
            id: "t5",
            year: "Feb 2025 – Dec 2025",
            location: "RESEARCH & INSIGHT",
            title: "Finding the human signal inside large-scale data.",
            subtitle: "Quantitative Research Assistant, Ipsos",
            details: "At Ipsos, I worked with large-scale, real-world customer experience data.\n\nI cleaned, checked, segmented, and analyzed over 25,000 data points to support NPS dashboards and experience-related decision-making. I also worked on competitive analysis, open-ended response coding, and customer feedback interpretation across different industries.\n\nThis role sharpened the way I move between detail and pattern.\n\nA single comment can reveal a pain point.\nA dashboard can reveal a trend.\nBut insight happens when the two begin to explain each other.\n\nI learned to translate messy human feedback into something teams could understand, discuss, and act on."
      },
      {
            id: "t6",
            year: "Oct 2025 – Dec 2025",
            location: "PRODUCT & DESIGN",
            title: "Designing from a small everyday question.",
            subtitle: "Air-Dry Assistant, WeChat Mini Program",
            details: "This project began with a very ordinary question:\n\nIs today suitable for drying laundry outdoors?\n\nI co-created this WeChat Mini Program with a friend. My main responsibilities included user research, scenario analysis, product definition, interaction flow design, usability testing, and post-launch reflection.\n\nWe started by looking at everyday weather-related frustrations. People did not just want raw weather data; they wanted a simple, trustworthy answer for a specific daily decision.\n\nFrom that question, we built a small product that translated weather conditions into practical recommendations. I worked on turning user needs into product logic, interface structure, and testable user flows.\n\nIt reminded me that meaningful products do not always start with a grand idea.\n\nSometimes, they start with paying attention to a tiny repeated inconvenience in daily life."
      },
      {
            id: "t7",
            year: "Jan 2026 – May 2026",
            location: "AI, FINANCE & SYSTEMS",
            title: "Working between research, emerging technology, and real-world systems.",
            subtitle: "Project Assistant, HK PolyU School of Accounting & Finance",
            details: "At the School of Accounting & Finance, I supported projects related to AI applications, tokenization, and emerging financial technologies.\n\nMy work sat between research, coordination, and execution. I helped structure workflows, support interdisciplinary collaboration, follow up on project details, and translate complex ideas into clearer processes.\n\nThis role reflected a question I kept returning to:\n\nHow do new technologies enter existing systems?\nWhere does friction appear?\nAnd what needs to be designed so that complexity becomes usable?\n\nIt made me more comfortable navigating uncertainty, especially in projects where the outcome is still being shaped while the work is already moving forward."
      },
      {
            id: "t8",
            year: "May 2026 – Present",
            location: "HEALTH, PRODUCT & CARE",
            title: "Designing a gentler way to understand food, body feedback, and daily energy.",
            subtitle: "Nouria, iOS App for Diet & Energy Management",
            details: "Nouria, also known as 食愈, is an iOS app designed for daily eating and energy management.\n\nIt began from a feeling I care about deeply: health tools often ask people to control themselves before they help people understand themselves.\n\nNouria takes a different approach.\n\nInstead of focusing only on calories, restriction, or discipline, it helps users build a clearer and gentler connection between what they eat and how their body responds.\n\nThe core idea is:\n\n一餐一饭，安放日常.\nOne meal at a time, making space for daily life.\n\nThe app combines food logging, nutrition analysis, and post-meal body feedback. Users can record meals through images or text, receive structured but non-judgmental analysis, and reflect on signals such as fullness, sleepiness, energy change, mood fluctuation, or digestive response.\n\nOver time, these records become a personal map of patterns:\n\nwhich meals feel steady,\nwhich combinations bring fatigue or fluctuation,\nand what kind of eating rhythm supports the user’s body best.\n\nA key part of Nouria is its visual energy system. Using SpriteKit, I explored how abstract body states could be translated into soft, dynamic visual feedback — not as a score, warning, or command, but as something users can feel and observe.\n\nI also redesigned the personal information area as a “Health Profile” rather than a settings page. The intention is to make users feel they are building a living understanding of their body, not filling out a cold list of parameters.\n\nMy role includes product concept design, user experience planning, core feature structure, interface copywriting, visual direction exploration, and parts of the SwiftUI interface and interaction implementation.\n\nWhat I care about most in this project is tone:\n\ngentle but not vague,\nscientific but not cold.\n\nNouria is my attempt to design a product that helps people understand their body without making them feel judged by it."
      }
],
  },
  clickToExpandHint: { content: "Click to expand" },
  closingA: { 
    content: "Looking back, this timeline is not simply about moving from business to psychology, or from research to product.\n\nIt is about learning how to observe.\n\nI learned to observe organizations through business.\nI learned to observe risk and responsibility through banking.\nI learned to observe culture through consumer technology.\nI learned to observe behavior through psychology.\nI learned to observe patterns through research.\nAnd I am now learning how to turn those observations into products, systems, and experiences people can actually use.\n\nI do not see myself as someone who only wants to optimize things.\n\nI want to understand them first:\n\nthe person,\nthe context,\nthe friction,\nthe hidden assumption,\nthe small moment where a better design could make life feel a little easier.\n\nThat is the kind of work I want to keep doing." 
  },
  closingB: {
    content: "This tape is never finished.\nIt grows as I move through the world.\n\nThank you for listening to both sides.\n\nIf you'd like to start over, you can eject the tapes and go back to the top."
  },
  playTapeBText: { content: "PLAY TAPE B" },
  backToTopTitle: { content: "EJECT" },
  galleryData: {
    rows: [
      { album: "gaze", caption: "Ancient Glow", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Ancient Glow.JPG") } },
      { album: "gaze", caption: "Beware the Deep", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Beware the Deep.JPG") } },
      { album: "gaze", caption: "Branches Over Lake", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Branches Over Lake.jpg") } },
      { album: "gaze", caption: "Chromatic Stream", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Chromatic Stream.JPG") } },
      { album: "gaze", caption: "City Chiclet", media: { type: "image", src: publicAsset("/images/my-gaze-framed/City Chiclet.JPG") } },
      { album: "gaze", caption: "City Grain", media: { type: "image", src: publicAsset("/images/my-gaze-framed/City Grain.JPG") } },
      { album: "gaze", caption: "Clue of the Crimson Walk", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Clue of the Crimson Walk.JPG") } },
      { album: "gaze", caption: "Color Strata", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Color Strata.jpg") } },
      { album: "gaze", caption: "Curious Whisker", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Curious Whisker.JPG") } },
      { album: "gaze", caption: "Dinner Patrol", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Dinner Patrol.JPG") } },
      { album: "gaze", caption: "Dreams Ignite", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Dreams Ignite.JPG") } },
      { album: "gaze", caption: "Ephemeral Burst", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Ephemeral Burst.JPG") } },
      { album: "gaze", caption: "Fading Light on Fall", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Fading Light on Fall.jpg") } },
      { album: "gaze", caption: "Fish-Mouth Rock", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Fish-Mouth Rock.jpg") } },
      { album: "gaze", caption: "Flow Divided", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Flow Divided.jpg") } },
      { album: "gaze", caption: "Fluff Meets Blue", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Fluff Meets Blue.jpg") } },
      { album: "gaze", caption: "Gold on Crimson", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Gold on Crimson.jpg") } },
      { album: "gaze", caption: "Green Canopy Solitude", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Green Canopy Solitude.JPG") } },
      { album: "gaze", caption: "Greens", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Greens.JPG") } },
      { album: "gaze", caption: "Heaven's Palette", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Heaven's Palette.jpg") } },
      { album: "gaze", caption: "Hello, My Dark Twin", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Hello, My Dark Twin.JPG") } },
      { album: "gaze", caption: "Hushed Gallery", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Hushed Gallery.JPG") } },
      { album: "gaze", caption: "Iced Murmur", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Iced Murmur.JPG") } },
      { album: "gaze", caption: "Inquisitive Paws", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Inquisitive Paws.JPG") } },
      { album: "gaze", caption: "Jade Staircase", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Jade Staircase.jpg") } },
      { album: "gaze", caption: "Kitty Quest", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Kitty Quest.JPG") } },
      { album: "gaze", caption: "Meadow Meets Motor", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Meadow Meets Motor.JPG") } },
      { album: "gaze", caption: "Meow-Ment in Time", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Meow-Ment in Time.JPG") } },
      { album: "gaze", caption: "Merging Shades", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Merging Shades.JPG") } },
      { album: "gaze", caption: "Mirrored Woods", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Mirrored Woods.jpg") } },
      { album: "gaze", caption: "Moss Meets Purple", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Moss Meets Purple.jpg") } },
      { album: "gaze", caption: "Nose Knows", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Nose Knows.JPG") } },
      { album: "gaze", caption: "Old Prayer, New Towers", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Old Prayer, New Towers.JPG") } },
      { album: "gaze", caption: "Rippling Green & Red", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Rippling Green & Red.JPG") } },
      { album: "gaze", caption: "Serene Glimpse", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Serene Glimpse.jpg") } },
      { album: "gaze", caption: "Shadow Flow", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Shadow Flow.jpg") } },
      { album: "gaze", caption: "Skyline Supervisor", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Skyline Supervisor.jpg") } },
      { album: "gaze", caption: "Snowmelt in woods", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Snowmelt in woods.jpg") } },
      { album: "gaze", caption: "Stillness Motion", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Stillness Motion.JPG") } },
      { album: "gaze", caption: "Stone Kingdom Residents", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Stone Kingdom Residents.JPG") } },
      { album: "gaze", caption: "Sunbeam Sovereign", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Sunbeam Sovereign.JPG") } },
      { album: "gaze", caption: "Tangerine Shade", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Tangerine Shade.jpg") } },
      { album: "gaze", caption: "Tiered Canvas", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Tiered Canvas.JPG") } },
      { album: "gaze", caption: "Tinted Terraces", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Tinted Terraces.jpg") } },
      { album: "gaze", caption: "Tiny Violet", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Tiny Violet.JPG") } },
      { album: "gaze", caption: "Trees taking a dip", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Trees taking a dip.jpg") } },
      { album: "gaze", caption: "Valley's Sunlit Sanctuary", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Valley’s Sunlit Sanctuary.JPG") } },
      { album: "gaze", caption: "Velvet & Turquoise", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Velvet & Turquoise.jpg") } },
      { album: "gaze", caption: "Warm fur, soft dreams", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Warm fur, soft dreams.jpg") } },
      { album: "gaze", caption: "Weedland's Tiny Star", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Weedland's Tiny Star.jpg") } },
      { album: "gaze", caption: "Where Waters Meet", media: { type: "image", src: publicAsset("/images/my-gaze-framed/Where Waters Meet.JPG") } },
      { album: "creation", caption: "Am I a witch yet?", media: { type: "image", src: publicAsset("/images/my-creations-rendered/am-i-a-witch-yet.JPG") } },
      { album: "creation", caption: "Cyber Spring Festival Fireworks", media: { type: "video", src: publicAsset("/images/my-creations-rendered/cyber-spring-festival-fireworks.MOV") } },
      { album: "creation", caption: "Glass of Light & Haze", media: { type: "image", src: publicAsset("/images/my-creations-rendered/glass-of-light-and-haze.jpg") } },
      { album: "creation", caption: "Level Up", media: { type: "image", src: publicAsset("/images/my-creations-rendered/level-up.jpg") } },
      { album: "creation", caption: "Not bronze, but close", media: { type: "image", src: publicAsset("/images/my-creations-rendered/not-bronze-but-close.JPG") } },
      { album: "creation", caption: "Red Haze Lace Wing", media: { type: "image", src: publicAsset("/images/my-creations-rendered/red-haze-lace-wing.jpg") } },
      { album: "creation", caption: "Warm felt, soft grass", media: { type: "image", src: publicAsset("/images/my-creations-rendered/warm-felt-soft-grass.JPG") } },
      { album: "creation", caption: "Woven Spectrum", media: { type: "image", src: publicAsset("/images/my-creations-rendered/woven-spectrum.JPG") } }
    ]
  }
};

const controls = {
  animationSpeed: { value: 1 },
  autoplay: { value: true },
  transitionSpeed: { value: 0.4 },
};

// --- Helper Functions ---
const scrollToFace = (targetId: string, maxWait = 3000): Promise<void> => {
  return new Promise((resolve, reject) => {
    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      performScroll(targetElement);
      resolve();
      return;
    }

    const observer = new MutationObserver(() => {
      const el = document.getElementById(targetId);
      if (el) {
        observer.disconnect();
        performScroll(el);
        resolve();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    setTimeout(() => {
      observer.disconnect();
      reject(new Error(`Element #${targetId} not found within ${maxWait}ms`));
    }, maxWait);
  });
};

const performScroll = (element: HTMLElement) => {
  try {
    element.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (e) {
    let container = element.parentElement;
    while (container) {
      const style = window.getComputedStyle(container);
      const isScrollable =
        style.overflow === "auto" ||
        style.overflow === "scroll" ||
        style.overflowY === "auto" ||
        style.overflowY === "scroll";
      if (isScrollable) {
        container.scrollTo({
          top: element.offsetTop - container.offsetTop,
          behavior: "smooth",
        });
        return;
      }
      container = container.parentElement;
    }
    const rect = element.getBoundingClientRect();
    window.scrollTo({
      top: window.scrollY + rect.top,
      behavior: "smooth",
    });
  }
};

// --- Components ---

function CassetteTapePlayer({
  hasTape = false,
  tapeColor = "#dc143c",
}: {
  hasTape?: boolean;
  tapeColor?: string;
}) {
  const shouldReduceMotion = useReducedMotion();
  const reelAnimation = hasTape && !shouldReduceMotion ? { rotate: 360 } : { rotate: 0 };
  const reelTransition = { duration: 1.45, repeat: Infinity, ease: "linear" } as const;
  const dialTransition = { duration: 5.5, repeat: Infinity, ease: "linear" } as const;

  return (
    <div className="relative w-[520px] h-[340px] max-w-[100vw] scale-75 sm:scale-100 origin-top flex justify-center">
      {/* Player Body Container */}
      <motion.div
        className="absolute bottom-0 w-[500px] h-[320px] rounded-sm shadow-[0_0px_80px_-10px_rgba(255,236,209,0.8)] flex gap-1 p-2"
        animate={
          hasTape && !shouldReduceMotion
            ? {
                boxShadow: [
                  "0 0px 80px -10px rgba(255,236,209,0.8)",
                  `0 0px 92px -4px ${tapeColor}66`,
                  "0 0px 80px -10px rgba(255,236,209,0.8)",
                ],
              }
            : undefined
        }
        transition={{ duration: 1.6, repeat: hasTape ? Infinity : 0, ease: "easeInOut" }}
        style={{
          background: "#d8cabc", // Base shadow color for the gaps between panels
        }}
      >
        {/* Left Column */}
        <div className="flex flex-col gap-1 w-[150px] h-full">
          {/* Top Left - Dials Panel (Cream) */}
          <div className="flex-1 bg-[#FDFBF7] rounded-sm relative shadow-sm border border-[#E5DFD3] flex items-center justify-center gap-3">
            {/* Screws */}
            <div className="absolute top-2 left-2 w-1.5 h-1.5 rounded-full bg-[#B8B0A3] shadow-inner" />
            <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[#B8B0A3] shadow-inner" />
            <div className="absolute bottom-2 left-2 w-1.5 h-1.5 rounded-full bg-[#B8B0A3] shadow-inner" />
            <div className="absolute bottom-2 right-2 w-1.5 h-1.5 rounded-full bg-[#B8B0A3] shadow-inner" />
            
            {/* Dial 1 */}
            <motion.div
              className="w-12 h-12 rounded-full bg-gradient-to-br from-[#F5F5F5] to-[#B0B0B0] shadow-[0_4px_6px_rgba(0,0,0,0.3)] relative overflow-hidden border border-[#D0D0D0]"
              animate={hasTape && !shouldReduceMotion ? { rotate: 360 } : { rotate: 0 }}
              transition={dialTransition}
            >
               <div className="absolute inset-0 rotate-45 bg-gradient-to-t from-black/20 to-transparent w-full h-full" />
               {/* Raised bar on dial */}
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-3 bg-gradient-to-b from-[#FDFDFD] to-[#C0C0C0] shadow-sm rotate-[-30deg]" />
            </motion.div>
            {/* Dial 2 */}
            <motion.div
              className="w-12 h-12 rounded-full bg-gradient-to-br from-[#F5F5F5] to-[#B0B0B0] shadow-[0_4px_6px_rgba(0,0,0,0.3)] relative overflow-hidden border border-[#D0D0D0]"
              animate={hasTape && !shouldReduceMotion ? { rotate: -360 } : { rotate: 0 }}
              transition={dialTransition}
            >
               <div className="absolute inset-0 rotate-45 bg-gradient-to-t from-black/20 to-transparent w-full h-full" />
               {/* Raised bar on dial */}
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-3 bg-gradient-to-b from-[#FDFDFD] to-[#C0C0C0] shadow-sm rotate-[45deg]" />
            </motion.div>
          </div>

          {/* Bottom Left - Speaker Grill (Coral/Orange) */}
          <div className="h-[150px] bg-[#ef6f3c] rounded-sm relative shadow-sm border border-[#d65a29] p-3">
            {/* Screws */}
            <div className="absolute top-2 left-2 w-1.5 h-1.5 rounded-full bg-[#B8B0A3] shadow-inner" />
            <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[#B8B0A3] shadow-inner" />
            <div className="absolute bottom-2 left-2 w-1.5 h-1.5 rounded-full bg-[#B8B0A3] shadow-inner" />
            <div className="absolute bottom-2 right-2 w-1.5 h-1.5 rounded-full bg-[#B8B0A3] shadow-inner" />
            
            {/* Grill holes grid */}
            <div className="w-full h-full grid grid-cols-9 grid-rows-9 gap-1 p-1 mt-1 opacity-90">
              {Array.from({ length: 81 }).map((_, i) => (
                <div key={i} className="rounded-full bg-[#6A3B30] shadow-[inset_0_1px_2px_rgba(0,0,0,0.8)]" />
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Main Deck */}
        <div className="flex-1 flex flex-col gap-1 h-full">
          {/* Tape Deck Window Area (Cream background, large window) */}
          <div className="h-[230px] bg-[#FDFBF7] rounded-sm relative shadow-sm border border-[#E5DFD3] flex items-center justify-center p-3">
             {/* Screws */}
             <div className="absolute top-2 left-2 w-1.5 h-1.5 rounded-full bg-[#B8B0A3] shadow-inner" />
             <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[#B8B0A3] shadow-inner" />
             <div className="absolute bottom-2 left-2 w-1.5 h-1.5 rounded-full bg-[#B8B0A3] shadow-inner" />
             <div className="absolute bottom-2 right-2 w-1.5 h-1.5 rounded-full bg-[#B8B0A3] shadow-inner" />
             
             {/* Deck Door / Window Frame */}
             <div className="w-[95%] h-[92%] border-2 border-[#E87A5D] rounded-sm p-1.5 relative bg-gradient-to-b from-[#F0ECE2] to-[#EAE5DA] shadow-sm">
               {/* Inner window - Transparent showing tape */}
               <div className="w-full h-full bg-[#222]/90 shadow-[inset_0_5px_15px_rgba(0,0,0,0.8)] rounded-sm relative overflow-hidden border border-[#D0C8B8] flex items-center justify-center">
                 {/* Handwriting Text inside the screen */}
                 {!hasTape && (
                   <motion.div
                     className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
                     animate={
                       shouldReduceMotion
                         ? undefined
                         : {
                             opacity: [0.72, 0.9, 0.78],
                             textShadow: [
                               "0 0 8px rgba(255,236,209,0.22)",
                               "0 0 16px rgba(255,236,209,0.36)",
                               "0 0 8px rgba(255,236,209,0.22)",
                             ],
                           }
                     }
                     transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                   >
                     <div 
                       className="text-[#ffecd1] text-xl sm:text-2xl text-center opacity-80"
                       style={{ 
                         fontFamily: "'Chalkduster', 'Bradley Hand', 'Comic Sans MS', cursive",
                         textShadow: "0 0 10px rgba(255,236,209,0.3)",
                         lineHeight: "1.4"
                       }}
                     >
                       <p>Welcome to the</p>
                       <p>scenes of my story</p>
                     </div>
                   </motion.div>
                 )}
                 
                 {/* Actual Tape inside */}
                 <AnimatePresence>
                   {hasTape && (
                     <motion.div
                       initial={{ scale: 0.95, opacity: 0, y: -20 }}
                       animate={{ scale: 1, opacity: 1, y: 0 }}
                       exit={{ scale: 0.95, opacity: 0, y: -20 }}
                       transition={{ duration: 0.5, ease: "easeOut" }}
                       className="absolute inset-2 rounded-sm"
                     >
                        {!shouldReduceMotion && (
                          <div className="pointer-events-none absolute -inset-3 z-30">
                            {Array.from({ length: 7 }).map((_, index) => (
                              <motion.span
                                key={index}
                                className="absolute h-[2px] w-5 rounded-full bg-white/70"
                                style={{
                                  left: `${18 + index * 10}%`,
                                  top: `${14 + (index % 3) * 18}%`,
                                  backgroundColor: index % 2 === 0 ? tapeColor : "#ffecd1",
                                }}
                                initial={{ opacity: 0, scaleX: 0, x: 0, rotate: index % 2 === 0 ? -18 : 18 }}
                                animate={{
                                  opacity: [0, 0.85, 0],
                                  scaleX: [0, 1, 0.35],
                                  x: index % 2 === 0 ? [0, -18, -28] : [0, 18, 28],
                                }}
                                transition={{
                                  duration: 0.72,
                                  delay: index * 0.035,
                                  ease: "easeOut",
                                }}
                              />
                            ))}
                          </div>
                        )}
                        {/* Tape details imitating the image */}
                        <div className="absolute inset-0 p-1 flex flex-col">
                           {/* Pink tape area */}
                           <div className="h-[65%] w-[96%] mx-auto bg-[#F4A4C8] rounded-md shadow-sm border border-[#E08AAB] relative flex items-center justify-center px-8 gap-12">
                              {/* Left Reel */}
                              <div className="w-14 h-14 rounded-full bg-[#F5F1E7] border-2 border-[#D0C8B8] flex items-center justify-center relative shadow-sm">
                                <div className="absolute inset-2 border-[6px] border-[#F4A4C8]/50 rounded-full" />
                                <div className="w-4 h-4 rounded-full bg-[#ef6f3c]" />
                                {/* Rotating teeth */}
                                <motion.div
                                  className="absolute inset-2 border-[4px] border-dashed border-[#B0A898] rounded-full"
                                  animate={reelAnimation}
                                  transition={reelTransition}
                                />
                              </div>
                              
                              {/* Tape Window between reels */}
                              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-8 bg-slate-900/60 rounded-sm shadow-inner" />

                              {/* Right Reel */}
                              <div className="w-14 h-14 rounded-full bg-[#F5F1E7] border-2 border-[#D0C8B8] flex items-center justify-center relative shadow-sm">
                                <div className="absolute inset-2 border-[6px] border-[#F4A4C8]/50 rounded-full" />
                                <div className="w-4 h-4 rounded-full bg-[#ef6f3c]" />
                                {/* Rotating teeth */}
                                <motion.div
                                  className="absolute inset-2 border-[4px] border-dashed border-[#B0A898] rounded-full"
                                  animate={hasTape && !shouldReduceMotion ? { rotate: -360 } : { rotate: 0 }}
                                  transition={reelTransition}
                                />
                              </div>
                           </div>
                           
                           {/* Bottom label section (Cream with holes) */}
                           <div className="h-[35%] bg-gradient-to-b from-[#F5F1E7] to-[#EAE5DA] rounded-b-md w-[96%] mx-auto relative overflow-hidden border border-[#D0C8B8] shadow-sm flex items-center justify-between px-6">
                              {/* Texture */}
                              <div
                                className="absolute inset-0 opacity-10 mix-blend-overlay"
                                style={{ backgroundImage: paperNoiseImage, backgroundSize: "150px 150px" }}
                              />
                              
                              {/* Screws and holes */}
                              <div className="w-2 h-2 rounded-full bg-[#333] shadow-inner relative z-10" />
                              <div className="flex gap-16 relative z-10">
                                <div className="w-4 h-4 rounded-full bg-[#333] shadow-inner" />
                                <div className="w-4 h-4 rounded-full bg-[#333] shadow-inner" />
                              </div>
                              <div className="w-2 h-2 rounded-full bg-[#333] shadow-inner relative z-10" />

                              {/* Angular detail lines */}
                              <div className="absolute bottom-0 left-0 w-0 h-0 border-l-[30px] border-l-transparent border-b-[40px] border-b-[#E87A5D]/20 border-r-[30px] border-r-transparent" />
                              <div className="absolute bottom-0 right-0 w-0 h-0 border-l-[30px] border-l-transparent border-b-[40px] border-b-[#E87A5D]/20 border-r-[30px] border-r-transparent" />
                           </div>
                        </div>
                     </motion.div>
                   )}
                 </AnimatePresence>

                 {/* Glass reflection overlay */}
                 <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/20 to-transparent pointer-events-none z-20 mix-blend-overlay" />
               </div>
             </div>
          </div>

          {/* Bottom Right - Controls Area */}
          <div className="flex-1 bg-[#FDFBF7] rounded-sm relative shadow-sm border border-[#E5DFD3] flex items-center px-4 justify-between">
             {/* Screws */}
             <div className="absolute bottom-2 left-2 w-1.5 h-1.5 rounded-full bg-[#B8B0A3] shadow-inner" />
             <div className="absolute bottom-2 right-2 w-1.5 h-1.5 rounded-full bg-[#B8B0A3] shadow-inner" />
             <div className="absolute top-2 left-2 w-1.5 h-1.5 rounded-full bg-[#B8B0A3] shadow-inner" />
             <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[#B8B0A3] shadow-inner" />
             
             {/* Black Screen */}
             <div className="tape-signal-screen w-[70px] h-[50px] bg-[#1e2323] rounded-sm shadow-[inset_0_2px_5px_rgba(0,0,0,0.8)] relative overflow-hidden ml-2 border border-slate-200">
                <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-bl from-white/10 to-transparent" />
                <div className="absolute inset-x-2 bottom-2 flex h-7 items-end gap-1">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <motion.span
                      key={index}
                      className="w-2 rounded-t-sm"
                      style={{ backgroundColor: hasTape ? tapeColor : "rgba(255,255,255,0.28)" }}
                      animate={
                        hasTape && !shouldReduceMotion
                          ? { height: [`${8 + index * 2}px`, `${24 - index}px`, `${10 + index * 3}px`] }
                          : { height: "8px" }
                      }
                      transition={{
                        duration: 0.9 + index * 0.08,
                        repeat: hasTape ? Infinity : 0,
                        ease: "easeInOut",
                      }}
                    />
                  ))}
                </div>
             </div>

             {/* Playback Controls Container */}
             <div className="flex gap-[2px] ml-4 bg-[#E5DFD3] p-[1px] rounded-sm">
                <div className="w-12 h-10 bg-[#F8F6F0] rounded-sm shadow-sm flex items-center justify-center text-black hover:bg-[#FDFBF7] cursor-pointer active:shadow-inner">
                   <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M19 20L9 12l10-8v16zM5 19h2V5H5v14z"/></svg>
                </div>
                <div className="w-12 h-10 bg-[#F8F6F0] rounded-sm shadow-sm flex items-center justify-center text-black hover:bg-[#FDFBF7] cursor-pointer active:shadow-inner">
                   <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M11 19V5L2 12l9 7zm2-14v14l9-7-9-7z"/></svg>
                </div>
                <div className="w-12 h-10 bg-[#F8F6F0] rounded-sm shadow-sm flex items-center justify-center text-black hover:bg-[#FDFBF7] cursor-pointer active:shadow-inner">
                   <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                </div>
                <div className="w-12 h-10 bg-[#F8F6F0] rounded-sm shadow-sm flex items-center justify-center text-black hover:bg-[#FDFBF7] cursor-pointer active:shadow-inner">
                   <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                </div>
             </div>

             {/* Power Button */}
             <div className="w-10 h-10 bg-[#ef6f3c] rounded-sm shadow-sm border border-[#d65a29] flex items-center justify-center text-black mr-1 hover:bg-[#fb7c49] cursor-pointer active:shadow-inner">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"></path><line x1="12" y1="2" x2="12" y2="12"></line></svg>
             </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function CassetteTape({
  label,
  sublabel,
  color = "#99d6ea",
  onClick,
  disabled = false,
}: {
  label: string;
  sublabel: string;
  color?: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  // Use the passed color prop for the accent (Tape A: pink, Tape B: cyan)
  const accentColor = color;
  const tapeBodyColor = "#FDFBF7"; // Main player body color
  const tapeBorderColor = "#E5DFD3"; // Player border color
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled || !onClick) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onClick();
    }
  };
  
  return (
    <motion.div
      whileHover={!disabled ? { y: -10, scale: 1.035, rotate: label === "TAPE A" ? -1.2 : 1.2 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      transition={softSpring}
      onClick={!disabled ? onClick : undefined}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      aria-label={`Play ${label}: ${sublabel}`}
      className={`
        relative cursor-pointer select-none group outline-none [transform:translateZ(0)]
        ${disabled ? "opacity-0 pointer-events-none" : "opacity-100"}
        w-[306px] h-[195px] sm:w-[360px] sm:h-[230px]
      `}
    >
      {/* Tape Graphic Wrapper to handle scaling */}
      <div className="absolute top-0 left-0 w-[360px] h-[230px] origin-top-left scale-[0.85] sm:scale-100">
        <div className="w-full h-full relative flex items-center justify-center shadow-[0_15px_25px_rgba(0,0,0,0.3)] rounded-[6px]" style={{ transform: "translateZ(0)" }}>
        
        {/* Main Cassette Shell */}
        <div className="w-full h-full rounded-[6px] shadow-[inset_0_2px_4px_rgba(255,255,255,0.8),inset_0_-2px_4px_rgba(0,0,0,0.05)] border relative overflow-hidden flex flex-col p-3"
             style={{ backgroundColor: tapeBodyColor, borderColor: tapeBorderColor }}>

            {/* Subtle noise texture */}
            <div className="absolute inset-0 opacity-[0.03] mix-blend-multiply pointer-events-none" style={{ backgroundImage: paperNoiseImage, backgroundSize: "150px 150px" }} />

            {/* Corner Screws */}
            <div className="absolute top-3 left-3 w-2 h-2 rounded-full bg-[#B8B0A3] shadow-inner flex items-center justify-center"><div className="w-1 h-[0.5px] bg-[#333] rotate-45" /><div className="w-[0.5px] h-1 bg-[#333] absolute rotate-45" /></div>
            <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-[#B8B0A3] shadow-inner flex items-center justify-center"><div className="w-1 h-[0.5px] bg-[#333] rotate-45" /><div className="w-[0.5px] h-1 bg-[#333] absolute rotate-45" /></div>
            <div className="absolute bottom-3 left-3 w-2 h-2 rounded-full bg-[#B8B0A3] shadow-inner flex items-center justify-center"><div className="w-1 h-[0.5px] bg-[#333] rotate-45" /><div className="w-[0.5px] h-1 bg-[#333] absolute rotate-45" /></div>
            <div className="absolute bottom-3 right-3 w-2 h-2 rounded-full bg-[#B8B0A3] shadow-inner flex items-center justify-center"><div className="w-1 h-[0.5px] bg-[#333] rotate-45" /><div className="w-[0.5px] h-1 bg-[#333] absolute rotate-45" /></div>

            {/* Top Tape Sticker Area */}
            <div className="flex-1 w-full rounded-sm shadow-[0_1px_2px_rgba(0,0,0,0.05)] border relative flex flex-col items-center bg-[#FDFCF9]"
                 style={{ borderColor: tapeBorderColor }}>
               
               {/* Colored Label Bar at Top */}
               <div className="absolute top-1.5 left-1.5 right-1.5 h-8 rounded-sm flex flex-col justify-center shadow-sm" style={{ backgroundColor: accentColor }}>
                  {/* Slight shine on the top label */}
                  <div className="absolute inset-x-0 top-0.5 h-[1px] bg-white/30" />
               </div>
               
               {/* Label Text - Printed directly on the sticker! */}
               <div className="absolute top-12 left-0 right-0 flex flex-col items-center justify-center z-20">
                  <TextContent 
                    content={label}
                    className="text-lg sm:text-xl font-heading font-black tracking-[0.1em] text-black"
                  />
                  <div className="w-24 sm:w-32 h-[1px] my-1 bg-[#CBD5E1]" />
                  <TextContent
                    content={sublabel}
                    className="text-[9px] sm:text-[10px] font-heading font-bold tracking-widest uppercase text-black"
                  />
               </div>
               
               {/* Center Tape Window Cutout */}
               <div className="w-[240px] h-[46px] bg-[#FDFBF7] rounded-[4px] shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)] flex items-center justify-between px-6 border border-[#E5DFD3] absolute bottom-3 left-1/2 -translate-x-1/2 z-10">
                  
                  {/* Left Reel */}
                  <div className="w-10 h-10 rounded-full border-2 border-[#E5DFD3] flex items-center justify-center relative bg-white shadow-sm">
                     {/* Spinning teeth inside reel */}
                     <div className="absolute inset-[2px] border-[2px] border-dashed border-[#D4CBB8] rounded-full group-hover:animate-[spin_4s_linear_infinite] group-focus-visible:animate-[spin_4s_linear_infinite]" />
                     <div className="w-3 h-3 rounded-full bg-[#D4CBB8]" />
                  </div>
                  
                  {/* Tape Window */}
                  <div className="w-24 h-7 bg-[#222] rounded-[2px] shadow-[inset_0_2px_5px_rgba(0,0,0,0.8)] flex items-center justify-center overflow-hidden border border-slate-300 relative">
                     {/* Glass reflection and magnetic tape line */}
                     <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-transparent" />
                     <div className="magnetic-line w-full h-[3px]" style={{ backgroundColor: accentColor }} />
                  </div>

                  {/* Right Reel */}
                  <div className="w-10 h-10 rounded-full border-2 border-[#E5DFD3] flex items-center justify-center relative bg-white shadow-sm">
                     {/* Spinning teeth inside reel */}
                     <div className="absolute inset-[2px] border-[2px] border-dashed border-[#D4CBB8] rounded-full group-hover:animate-[spin_4s_linear_infinite] group-focus-visible:animate-[spin_4s_linear_infinite]" />
                     <div className="w-3 h-3 rounded-full bg-[#D4CBB8]" />
                  </div>
               </div>
            </div>
            
            {/* Bottom Bridge Section (Thick trapezoid base) */}
            <div className="h-[40px] w-full relative flex items-end justify-center pt-2">
               <div className="w-[85%] h-full border-t border-x shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)] flex items-center justify-between px-4 bg-gradient-to-b from-[#FDFBF7] to-[#F5EFE4]"
                    style={{ 
                      borderColor: tapeBorderColor,
                      clipPath: 'polygon(5% 0%, 95% 0%, 100% 100%, 0% 100%)' 
                    }}>
                 
                 {/* 5 Bottom holes (Added inner shadow so they look like actual holes) */}
                 <div className="w-2.5 h-2.5 rounded-full bg-[#222] shadow-[inset_0_1px_2px_black]" />
                 <div className="w-3.5 h-3.5 rounded-full bg-[#222] shadow-[inset_0_1px_2px_black]" />
                 <div className="w-4 h-4 rounded-[3px] bg-[#222] shadow-[inset_0_1px_2px_black]" />
                 <div className="w-3.5 h-3.5 rounded-full bg-[#222] shadow-[inset_0_1px_2px_black]" />
                 <div className="w-2.5 h-2.5 rounded-full bg-[#222] shadow-[inset_0_1px_2px_black]" />
                 
               </div>
            </div>
            </div>
        </div>
      </div>
    </motion.div>
  );
}

function DesktopFace() {
  const [activeTape, setActiveTape] = useState<"A" | "B" | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const desktopFaceRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = desktopFaceRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const intro = gsap.timeline({
        defaults: { duration: 0.9, ease: "power3.out" },
        delay: 0.15,
      });

      intro
        .from("[data-gsap='player']", {
          opacity: 0,
          y: 34,
          scale: 0.96,
          filter: "blur(6px)",
        })
        .from(
          "[data-gsap='instruction']",
          {
            opacity: 0,
            y: 12,
            letterSpacing: "0.24em",
          },
          "-=0.45",
        )
        .from(
          "[data-gsap='tape-card']",
          {
            opacity: 0,
            y: 36,
            rotate: -2,
            stagger: 0.14,
          },
          "-=0.35",
        );

      gsap.to("[data-gsap='tape-card']", {
        y: -7,
        duration: 2.8,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        stagger: 0.28,
      });
    }, root);

    return () => ctx.revert();
  }, []);

  const handleTapeClick = (tape: "A" | "B") => {
    if (activeTape) return;
    setActiveTape(tape);
    setIsPlaying(true);

    const targetId = tape === "A" ? "tape-a" : "tape-b";

    setTimeout(() => {
      scrollToFace(targetId).catch((err) => {
        console.warn("Navigation failed:", err);
      });
    }, 120);

    setTimeout(() => {
      setActiveTape(null);
      setIsPlaying(false);
    }, 900);
  };

  const tapeAColor = "#99d6ea"; // Light Blue
  const tapeBColor = "#b7a4ea"; // Light purple

  return (
    <div
      ref={desktopFaceRef}
      id="face-jqdtmp"
      className="w-full min-h-screen flex flex-col items-center justify-center py-16 relative overflow-hidden bg-transparent"
    >
      {/* Film Grain Overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          opacity: 0.04,
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' /%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' /%3E%3C/svg%3E\")",
        }}
      />

      <FaceContentContainer
        className="relative z-10 flex flex-col items-center gap-12"
        style={{ maxWidth: "1100px", margin: "0 auto" }}
      >
        {/* Cassette Tag Player */}
        <div data-gsap="player" className="relative z-20 opacity-100">
          <CassetteTapePlayer
            hasTape={isPlaying}
            tapeColor={activeTape === "A" ? tapeAColor : tapeBColor}
          />
        </div>

        {/* Instruction Text */}
        <div data-gsap="instruction" className="relative z-20 text-center opacity-100">
          <TextContent
            content={blocks.instructionText.content}
            className="font-body font-light text-[13px] uppercase"
            style={{
              color: "rgba(0,0,0,0.95)",
              letterSpacing: "0.12em",
            }}
          />
        </div>

        {/* Cassette Tapes */}
        <motion.div className="flex flex-col md:flex-row gap-12 md:gap-20 items-center justify-center mt-8">
          {/* Tag A - Cherry Red */}
          <BorderGlow
            data-gsap="tape-card"
            edgeSensitivity={24}
            glowColor="185 72 72"
            backgroundColor="rgba(255, 251, 245, 0.18)"
            borderRadius={16}
            glowRadius={56}
            glowIntensity={1.2}
            coneSpread={28}
            animated
            colors={["#99d6ea", "#f3b8c8", "#f2f2c8"]}
            fillOpacity={0.28}
            className={`relative z-20 rounded-[6px] opacity-100 shadow-[0_0px_30px_rgba(255,236,209,0.6)] transition-transform duration-300 ${
              activeTape === "A" ? "scale-[0.98]" : "scale-100"
            }`}
          >
            <CassetteTape
              label={blocks.tapeALabel.content}
              sublabel={blocks.tapeASubLabel.content}
              color={tapeAColor}
              onClick={() => handleTapeClick("A")}
              disabled={!!activeTape}
            />
          </BorderGlow>

          {/* Tag B - Royal Blue */}
          <BorderGlow
            data-gsap="tape-card"
            edgeSensitivity={24}
            glowColor="278 78 76"
            backgroundColor="rgba(255, 251, 245, 0.18)"
            borderRadius={16}
            glowRadius={56}
            glowIntensity={1.25}
            coneSpread={28}
            animated
            colors={["#b7a4ea", "#f472b6", "#38bdf8"]}
            fillOpacity={0.28}
            className={`relative z-20 rounded-[6px] opacity-100 shadow-[0_0px_30px_rgba(255,236,209,0.6)] transition-transform duration-300 ${
              activeTape === "B" ? "scale-[0.98]" : "scale-100"
            }`}
          >
            <CassetteTape
              label={blocks.tapeBLabel.content}
              sublabel={blocks.tapeBSubLabel.content}
              color={tapeBColor}
              onClick={() => handleTapeClick("B")}
              disabled={!!activeTape}
            />
          </BorderGlow>
        </motion.div>
      </FaceContentContainer>
    </div>
  );
}

function TapeAFace() {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const scrollToTop = () => {
    scrollToFace("face-jqdtmp");
  };

  const scrollToTapeB = () => {
    scrollToFace("tape-b");
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const raisedTextBase = {
    textShadow:
      "0 1px 0 rgba(255,255,255,0.72), 0 2px 0 rgba(255,255,255,0.46), 8px 10px 14px rgba(120,102,83,0.14), 16px 18px 26px rgba(120,102,83,0.09), 24px 26px 36px rgba(120,102,83,0.07)",
    filter: "drop-shadow(0 1px 0 rgba(255,255,255,0.35))",
  } as const;

  const raisedTextStyles = {
    meta: {
      ...raisedTextBase,
      letterSpacing: "0.2em",
    },
    title: {
      ...raisedTextBase,
      letterSpacing: "0.01em",
    },
    subtitle: {
      ...raisedTextBase,
      letterSpacing: "0.12em",
    },
    hint: {
      textShadow:
        "0 1px 0 rgba(255,255,255,0.7), 6px 8px 12px rgba(120,102,83,0.12), 12px 14px 20px rgba(120,102,83,0.07)",
      letterSpacing: "0.2em",
    },
  } as const;

  return (
    <div
      id="tape-a"
      className="bg-transparent text-black w-full min-h-screen py-32 relative overflow-hidden"
    >
      {/* Film Grain */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          opacity: 0.04,
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' /%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' /%3E%3C/svg%3E\")",
        }}
      />

      <FaceContentContainer
        className="relative px-6"
        style={{ maxWidth: "800px", margin: "0 auto" }}
      >
        {/* Large Header Section */}
        {blocks.tapeA.header && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            viewport={{ once: true }}
            className="flex flex-col items-center justify-center pt-8 pb-12"
          >
            <div className="relative inline-block mb-8">
              <TextContent
                content={blocks.tapeA.header}
                className="text-4xl md:text-5xl font-heading font-black text-black uppercase tracking-[0.2em] relative inline-block drop-shadow-sm"
              />
              <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-32 h-[3px] bg-gradient-to-r from-transparent via-[#99d6ea] to-transparent opacity-80 blur-[0.5px]" />
            </div>
            
            {blocks.tapeA.subHeader && (
              <TextContent
                content={blocks.tapeA.subHeader}
                className="text-2xl md:text-3xl font-heading font-medium leading-[1.7] text-center"
                style={{ color: "rgba(15,23,42,0.85)", maxWidth: "480px" }}
              />
            )}
          </motion.div>
        )}

        {/* Introduction */}
        {blocks.tapeA.intro && (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 0.2, ease: "easeOut" }}
            viewport={{ once: true }}
            style={{ marginBottom: "80px", maxWidth: "480px" }}
          >
            <TextContent
              content={blocks.tapeA.intro}
              className="text-[15px] font-body font-light"
              style={{
                color: "rgba(0,0,0,0.92)",
                lineHeight: "1.7",
                letterSpacing: "0.12em",
              }}
            />
          </motion.div>
        )}

        {/* Timeline Section */}
        <div style={{ marginBottom: "120px" }}>
          {blocks.timelineData.rows.map((row, index) => (
            <motion.div
              key={row.id}
              initial={{
                opacity: 0,
                y: 34,
                x: index % 2 === 0 ? -16 : 16,
                filter: "blur(5px)",
              }}
              whileInView={{
                opacity: 1,
                y: 0,
                x: 0,
                filter: "blur(0px)",
              }}
              transition={{
                duration: 0.78,
                delay: index * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              viewport={inViewViewport}
              className="group"
            >
              <button
                onClick={() => toggleExpand(row.id)}
                data-testid={`button-timeline-expand-${row.id}`}
                className="relative w-full overflow-hidden text-left py-6 transition-all duration-500 cursor-pointer hover:bg-white/10 hover:translate-x-1 focus-visible:bg-white/10 focus-visible:outline-none px-4 -mx-4 rounded"
                style={{ borderBottom: "none" }}
              >
                <span aria-hidden="true" className="timeline-row-marker" />
                <div className="flex flex-col gap-3">
                  {/* Year and Location */}
                  <div
                    className="text-[11px] font-body font-light uppercase"
                    style={{
                      color: "rgba(51,65,85,0.8)",
                      ...raisedTextStyles.meta,
                    }}
                  >
                    {row.year} · {row.location}
                  </div>

                  {/* Title */}
                  <div
                    className="text-[17px] font-heading font-semibold leading-[1.5] pr-8"
                    style={{ color: "rgba(15,23,42,0.85)", ...raisedTextStyles.title }}
                  >
                    {row.title}
                  </div>

                  {/* Subtitle */}
                  <div
                    className="text-[13px] font-body font-normal"
                    style={{
                      color: "rgba(51,65,85,0.8)",
                      ...raisedTextStyles.subtitle,
                    }}
                  >
                    {row.subtitle}
                  </div>

                  {/* Expand Hint */}
                  {row.details && expandedId !== row.id && (
                    <div
                      className="text-[11px] font-body font-light mt-1 opacity-0 group-hover:opacity-60 transition-opacity duration-300"
                      style={{
                        color: "rgba(0,0,0,0.5)",
                        ...raisedTextStyles.hint,
                      }}
                    >
                      <TextContent
                        content={blocks.clickToExpandHint.content}
                      />
                    </div>
                  )}

                  {/* Expanded Details */}
                  {row.details && (
                    <motion.div
                      initial={false}
                      animate={expandedId === row.id ? "open" : "closed"}
                      variants={{
                        open: {
                          height: "auto",
                          opacity: 1,
                          marginTop: 12,
                        },
                        closed: {
                          height: 0,
                          opacity: 1,
                          marginTop: 0,
                        },
                      }}
                      transition={{
                        height: { duration: 0.68, ease: [0.22, 1, 0.36, 1] },
                        marginTop: { duration: 0.54, ease: [0.22, 1, 0.36, 1] },
                      }}
                      className="overflow-hidden"
                      style={{ perspective: "1600px" }}
                    >
                      <motion.div
                        variants={{
                          open: {
                            rotateX: 0,
                            y: 0,
                            opacity: 1,
                            filter: "blur(0px)",
                          },
                          closed: {
                            rotateX: -102,
                            y: -10,
                            opacity: 0.72,
                            filter: "blur(0.45px)",
                          },
                        }}
                        transition={{
                          duration: 0.64,
                          ease: [0.2, 0.9, 0.24, 1],
                        }}
                        style={{
                          transformOrigin: "top center",
                          transformStyle: "preserve-3d",
                          backfaceVisibility: "hidden",
                        }}
                        className="origin-top will-change-transform"
                      >
                        <div className="relative pt-5">
                          <motion.div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-px"
                            variants={{
                              open: {
                                background:
                                  "linear-gradient(90deg, transparent, rgba(217,155,30,0.24), transparent)",
                                boxShadow: "0 6px 18px rgba(217,155,30,0.12)",
                              },
                              closed: {
                                background:
                                  "linear-gradient(90deg, transparent, rgba(217,155,30,0.72), transparent)",
                                boxShadow: "0 16px 24px rgba(148,95,17,0.2)",
                              },
                            }}
                            transition={{ duration: 0.56, ease: [0.2, 0.9, 0.24, 1] }}
                          />
                          <motion.div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 top-0 h-16"
                            variants={{
                              open: {
                                opacity: 0.35,
                                background:
                                  "linear-gradient(180deg, rgba(148,95,17,0.08), rgba(255,255,255,0.1) 32%, transparent 82%)",
                              },
                              closed: {
                                opacity: 0.95,
                                background:
                                  "linear-gradient(180deg, rgba(133,82,12,0.3), rgba(255,255,255,0.1) 26%, transparent 78%)",
                              },
                            }}
                            transition={{ duration: 0.6, ease: [0.2, 0.9, 0.24, 1] }}
                          />
                          {row.id === "t6" && (
                            <div className="float-right mb-4 ml-5 w-[112px] overflow-hidden rounded-md border border-[#E5DFD3] bg-white/55 p-2 shadow-sm backdrop-blur-sm sm:w-[150px]">
                              <img
                                src={publicAsset("/images/air-dry-assistant-qr.jpg")}
                                alt="Air-Dry Assistant WeChat Mini Program QR Code"
                                className="h-auto w-full rounded object-cover"
                              />
                            </div>
                          )}
                          <TextContent
                            content={row.details}
                            className="text-[14px] font-body font-light"
                            style={{
                              color: "rgba(0,0,0,0.92)",
                              lineHeight: "1.7",
                              letterSpacing: "0.12em",
                              maxWidth: "600px",
                              whiteSpace: "pre-wrap",
                            }}
                          />
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </div>
              </button>

              {/* Separator */}
              <div
                className="h-px"
                style={{
                  background: "rgba(255,255,255,0.12)",
                  opacity: 0.4,
                  width: "1px",
                  minWidth: "100%",
                }}
              />
            </motion.div>
          ))}
        </div>

        {/* Closing Section */}
        <motion.div
          initial={{ opacity: 0, y: 30, filter: "blur(5px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          viewport={inViewViewport}
          style={{
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: "64px",
            maxWidth: "600px",
          }}
        >
          <TextContent
            content={blocks.closingA.content}
            className="text-[15px] font-body font-light mb-12"
            style={{
              color: "rgba(0,0,0,0.95)",
              lineHeight: "1.7",
              letterSpacing: "0.12em",
            }}
          />

          <button
            onClick={scrollToTapeB}
            className="group inline-flex items-center gap-3 text-[11px] font-body font-medium uppercase transition-opacity duration-300 hover:opacity-70 cursor-pointer"
            style={{
              color: "rgba(15,23,42,0.85)",
              letterSpacing: "0.2em",
            }}
          >
            <TextContent content={blocks.playTapeBText.content} />
            <span className="group-hover:translate-x-1 transition-transform duration-300">
              →
            </span>
          </button>
        </motion.div>
      </FaceContentContainer>

      {/* Floating Eject Button */}
      <button
        onClick={scrollToTop}
        className="fixed bottom-8 right-8 w-10 h-10 rounded-full text-[11px] flex items-center justify-center transition-opacity duration-300 hover:opacity-50 z-50 cursor-pointer bg-white/5 hover:bg-white/10"
        style={{
          color: "rgba(51,65,85,0.8)",
          border: "1px solid rgba(255,255,255,0.12)",
        }}
        title={blocks.backToTopTitle.content}
      >
        ▲
      </button>
    </div>
  );
}

function TapeBFace() {
  const tapeBRef = useRef<HTMLDivElement | null>(null);
  const gallerySections = useMemo(() => {
    const creations = blocks.galleryData.rows.filter((row) => row.album === "creation");
    const sights = blocks.galleryData.rows.filter((row) => row.album === "gaze");

    return {
      sights: {
        label: "My Gaze Framed",
        rows: sights,
      },
      creations: {
        label: "My Creations Rendered",
        rows: creations,
      },
    };
  }, []);

  const sightRows = gallerySections.sights.rows;
  const creationRows = gallerySections.creations.rows;
  const [sightIndex, setSightIndex] = useState(1);
  const [sightDirection, setSightDirection] = useState(1);
  const [creationIndex, setCreationIndex] = useState(-1);
  const [creationDirection, setCreationDirection] = useState(1);
  const [expandedSightIndex, setExpandedSightIndex] = useState<number | null>(null);
  const clampIndex = (index: number, total: number) =>
    Math.max(0, Math.min(total - 1, index));
  const clampCreationIndex = (index: number) =>
    Math.max(-1, Math.min(creationRows.length - 1, index));

  const sightSafeIndex = Math.min(sightIndex, Math.max(sightRows.length - 1, 0));
  const isCreationCover = creationIndex < 0;
  const creationSafeIndex = isCreationCover ? 0 : Math.min(creationIndex, Math.max(creationRows.length - 1, 0));
  const sightActiveRow = sightRows[sightSafeIndex];
  const creationActiveRow = creationRows[creationSafeIndex];
  const expandedSightRow =
    expandedSightIndex === null ? null : sightRows[clampIndex(expandedSightIndex, sightRows.length)];

  const goToSightIndex = (index: number) => {
    const nextIndex = clampIndex(index, sightRows.length);
    if (nextIndex !== sightIndex) {
      setSightDirection(nextIndex > sightIndex ? 1 : -1);
    }
    setSightIndex(nextIndex);
  };

  const goToPrevSight = () => {
    goToSightIndex(sightIndex - 1);
  };

  const goToNextSight = () => {
    goToSightIndex(sightIndex + 1);
  };

  const goToCreationIndex = (index: number) => {
    const nextIndex = clampCreationIndex(index);
    setCreationDirection(nextIndex >= creationIndex ? 1 : -1);
    setCreationIndex(nextIndex);
  };

  const goToPrevCreation = () => {
    goToCreationIndex(creationIndex - 1);
  };

  const goToNextCreation = () => {
    goToCreationIndex(creationIndex + 1);
  };

  const handleCreationSwipe = (offsetX: number) => {
    if (offsetX <= -70) {
      goToNextCreation();
      return;
    }

    if (offsetX >= 70) {
      goToPrevCreation();
    }
  };

  const toAssetSrc = (src: string) =>
    src
      .split("/")
      .map((part, index) => (index === 0 ? part : encodeURIComponent(part)))
      .join("/");

  const renderGalleryMedia = (
    row: (typeof blocks.galleryData.rows)[number],
    className: string,
    testId?: string,
    loading?: "lazy",
  ) => {
    if (row.media.type === "video") {
      return (
        <video
          src={toAssetSrc(row.media.src)}
          className={className}
          data-testid={testId}
          aria-label={row.caption}
          title={row.caption}
          muted
          loop
          playsInline
          controls
          preload="metadata"
        />
      );
    }

    return (
      <img
        src={toAssetSrc(row.media.src)}
        alt={row.caption}
        data-testid={testId}
        className={className}
        loading={loading}
      />
    );
  };

  const handleSightSwipe = (offsetY: number) => {
    if (offsetY <= -60) {
      goToNextSight();
      return;
    }

    if (offsetY >= 60) {
      goToPrevSight();
    }
  };

  useEffect(() => {
    const root = tapeBRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-gsap='file-box']", {
        scrollTrigger: {
          trigger: "[data-gsap='file-box']",
          start: "top 78%",
          once: true,
        },
        opacity: 0,
        y: 72,
        rotateX: 8,
        duration: 1,
        ease: "power3.out",
      });

      gsap.from("[data-gsap='file-box-depth']", {
        scrollTrigger: {
          trigger: "[data-gsap='file-box']",
          start: "top 78%",
          once: true,
        },
        opacity: 0,
        y: 28,
        x: -18,
        stagger: 0.08,
        duration: 0.8,
        ease: "power2.out",
      });

      gsap.from("[data-gsap='folder']", {
        scrollTrigger: {
          trigger: "[data-gsap='folder']",
          start: "top 80%",
          once: true,
        },
        opacity: 0,
        y: 64,
        rotate: -1.5,
        duration: 1,
        ease: "power3.out",
      });

      gsap.from("[data-gsap='folder-tab']", {
        scrollTrigger: {
          trigger: "[data-gsap='folder']",
          start: "top 80%",
          once: true,
        },
        opacity: 0,
        x: -36,
        duration: 0.85,
        ease: "power2.out",
      });

      gsap.from("[data-gsap='folder-card']", {
        scrollTrigger: {
          trigger: "[data-gsap='folder']",
          start: "top 72%",
          once: true,
        },
        opacity: 0,
        y: 30,
        scale: 0.97,
        stagger: 0.08,
        duration: 0.75,
        ease: "power2.out",
      });
    }, root);

    return () => ctx.revert();
  }, []);

  if (!sightActiveRow || !creationActiveRow) return null;

  const renderSightDesktop = () => {
    const filmPreviewStart = Math.min(
      Math.max(sightSafeIndex - 1, 0),
      Math.max(sightRows.length - 3, 0),
    );
    const filmPreviewRows = sightRows.slice(filmPreviewStart, filmPreviewStart + 3);

    return (
      <div data-gsap="file-box" className="relative mx-auto min-h-[700px] max-w-[980px] overflow-visible rounded-[18px] bg-transparent px-8 py-10">

        <div className="relative z-10 mx-auto flex w-full max-w-[720px] flex-col items-center">
          <div data-gsap="file-box-depth" className="relative z-20 h-[146px] w-[520px] max-w-full rounded-[48px] bg-[#171a1d] shadow-[0_22px_42px_rgba(12,18,20,0.24),inset_0_10px_18px_rgba(255,255,255,0.08)]">
            <div className="absolute -left-10 top-8 h-24 w-20 rounded-full bg-[#111417] shadow-[inset_10px_0_18px_rgba(255,255,255,0.08)]" />
            <div className="absolute -right-3 top-3 h-[120px] w-12 rounded-r-[28px] bg-[#111417]" />
            <div className="absolute inset-x-20 top-5 h-[78px] rounded-[18px] bg-[linear-gradient(180deg,#e1b82b,#d2a21e)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]" />
            <div className="absolute left-[112px] top-9 font-heading text-[24px] font-black uppercase leading-none tracking-[0.08em] text-black/66">LIVING ARCHIVE</div>
            <div className="absolute left-[116px] top-[78px] font-body text-[15px] font-black uppercase tracking-[0.12em] text-black">My Gaze Framed</div>
            <div className="absolute right-[105px] top-[73px] font-body text-[11px] font-black uppercase tracking-[0.18em] text-black/72">visual index</div>
            <div className="absolute bottom-0 left-24 right-24 flex justify-between font-heading text-[20px] font-black text-white">
              <span className="text-[16px]">PHOTO</span>
              <span>{String(sightSafeIndex + 1).padStart(2, "0")} / {String(sightRows.length).padStart(2, "0")}</span>
            </div>
          </div>

          <motion.div
            key={`desktop-film-${sightSafeIndex}-${sightActiveRow.media.src}`}
            drag="y"
            dragConstraints={{ top: -40, bottom: 40 }}
            onDragEnd={(_, info) => handleSightSwipe(info.offset.y)}
            whileDrag={{ scale: 0.985 }}
            initial={{ opacity: 0, y: sightDirection > 0 ? 46 : -46, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 -mt-2 block w-[292px] min-h-[392px] cursor-grab bg-black px-[34px] pb-7 pt-3 opacity-100 shadow-[0_22px_48px_rgba(12,18,20,0.22)] active:cursor-grabbing"
            data-testid="panel-gallery-sight-swipe"
          >
            <div className="absolute inset-y-0 left-2 flex flex-col justify-around py-4">
              {Array.from({ length: 10 }).map((_, index) => (
                <span key={index} className="block h-3 w-4 rounded-[3px] bg-[#e7eef0]" />
              ))}
            </div>
            <div className="absolute inset-y-0 right-2 flex flex-col justify-around py-4">
              {Array.from({ length: 10 }).map((_, index) => (
                <span key={index} className="block h-3 w-4 rounded-[3px] bg-[#e7eef0]" />
              ))}
            </div>

            <div className="space-y-3">
              {filmPreviewRows.map((row, index) => {
                const actualIndex = filmPreviewStart + index;
                const isSelected = actualIndex === sightSafeIndex;

                return (
                  <button
                    key={`${row.caption}-${actualIndex}`}
                    type="button"
                    onClick={() => {
                      goToSightIndex(actualIndex);
                      setExpandedSightIndex(actualIndex);
                    }}
                    className={`group relative block w-full border-[6px] border-black bg-[#f8f8f2] transition-all duration-300 ${
                      isSelected ? "scale-[1.02] shadow-[0_0_0_2px_rgba(255,255,255,0.7)]" : "opacity-86 hover:opacity-100"
                    }`}
                    aria-label={`Open ${row.caption}`}
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-white">
                      {renderGalleryMedia(
                        row,
                        "h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]",
                        isSelected ? "img-gallery-sight-active" : undefined,
                        isSelected ? undefined : "lazy",
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>

          <div className="relative z-20 mt-7 w-full max-w-[620px] rounded-[20px] border border-white/45 bg-white/36 px-7 py-5 text-center shadow-[0_18px_42px_rgba(54,79,88,0.12)] backdrop-blur-sm">
            <p className="font-body text-[10px] uppercase tracking-[0.28em] text-black/42">pull the film / drag vertically</p>
            <h4 className="mt-2 font-heading text-[24px] font-semibold uppercase tracking-[0.08em] text-black" data-testid="text-gallery-sight-caption">
              {sightActiveRow.caption}
            </h4>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={goToPrevSight}
                data-testid="button-gallery-sight-prev-inline"
                disabled={sightSafeIndex === 0}
                className="flex h-11 w-28 items-center justify-center rounded-full border border-[#d6c8b5] bg-white/58 text-black/62 transition hover:bg-white/78 disabled:cursor-not-allowed disabled:opacity-35"
              >
                ↑
              </button>
              <span className="font-body text-[10px] uppercase tracking-[0.22em] text-black/38">
                {String(sightSafeIndex + 1).padStart(2, "0")} / {String(sightRows.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={goToNextSight}
                data-testid="button-gallery-sight-next-inline"
                disabled={sightSafeIndex === sightRows.length - 1}
                className="flex h-11 w-28 items-center justify-center rounded-full border border-[#d6c8b5] bg-white/58 text-black/62 transition hover:bg-white/78 disabled:cursor-not-allowed disabled:opacity-35"
              >
                ↓
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderTextureDesktop = () => {
    return (
      <div data-gsap="folder" className="relative mx-auto max-w-[1080px] pb-4 pt-8">
        <div className="relative mx-auto rounded-[18px] bg-[#d8caba] p-4 shadow-[0_36px_78px_rgba(64,54,42,0.18)] [perspective:1800px]">
          <div className="pointer-events-none absolute inset-4 rounded-[14px] border border-black/8" />
          <div className="grid min-h-[560px] grid-cols-[0.92fr_1.08fr] overflow-hidden rounded-[12px] border border-black/10 bg-[#f6f1e6] shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]">
            <div className="relative border-r border-black/10 bg-[#f1eadc] px-9 py-10">
              <div className="pointer-events-none absolute inset-0 opacity-[0.16] [background-image:url('data:image/svg+xml,%3Csvg viewBox=%220 0 180 180%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.75%22 numOctaves=%224%22/%3E%3C/filter%3E%3Crect width=%22180%22 height=%22180%22 filter=%22url(%23n)%22/%3E%3C/svg%3E')]" />
              <div className="relative flex h-full flex-col">
                <p className="font-body text-[10px] uppercase tracking-[0.32em] text-black/36">Album two</p>
                <h3 className="mt-8 max-w-[320px] font-heading text-[42px] font-light uppercase leading-[1.08] tracking-[0.12em] text-black/78">
                  My Creations Rendered
                </h3>
                <p className="mt-8 max-w-[320px] font-body text-[15px] leading-relaxed tracking-[0.02em] text-black/58">
                  A small flipbook of objects, surfaces, images, and experiments gathered as a studio archive.
                </p>
                <div className="mt-10 grid gap-2">
                  <button
                    type="button"
                    data-testid="button-gallery-texture-cover"
                    onClick={() => goToCreationIndex(-1)}
                    className={`rounded-full border px-4 py-2 text-left font-body text-[10px] uppercase tracking-[0.18em] transition ${
                      isCreationCover ? "border-black/22 bg-black/8 text-black" : "border-black/8 bg-white/28 text-black/50 hover:bg-white/48"
                    }`}
                  >
                    Cover
                  </button>
                  {creationRows.map((row, index) => (
                    <button
                      key={row.caption}
                      type="button"
                      data-testid={`button-gallery-texture-chip-${index}`}
                      onClick={() => goToCreationIndex(index)}
                      className={`truncate rounded-full border px-4 py-2 text-left font-body text-[10px] uppercase tracking-[0.18em] transition ${
                        !isCreationCover && index === creationSafeIndex
                          ? "border-black/22 bg-black/8 text-black"
                          : "border-black/8 bg-white/28 text-black/50 hover:bg-white/48"
                      }`}
                    >
                      {String(index + 1).padStart(2, "0")} · {row.caption}
                    </button>
                  ))}
                </div>
                <div className="mt-auto flex items-center justify-between pt-8 font-body text-[10px] uppercase tracking-[0.24em] text-black/36">
                  <span>drag or click</span>
                  <span>{isCreationCover ? "cover" : `${String(creationSafeIndex + 1).padStart(2, "0")} / ${String(creationRows.length).padStart(2, "0")}`}</span>
                </div>
              </div>
            </div>

            <motion.div
              drag="x"
              dragConstraints={{ left: -50, right: 50 }}
              onDragEnd={(_, info) => handleCreationSwipe(info.offset.x)}
              whileDrag={{ scale: 0.992 }}
              className="relative cursor-grab overflow-hidden bg-[#fbf7ed] px-10 py-9 active:cursor-grabbing"
              data-testid="panel-gallery-texture-flipbook"
            >
              <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-[linear-gradient(90deg,rgba(70,52,36,0.16),transparent)]" />
              <div className="pointer-events-none absolute inset-0 opacity-[0.11] [background-image:url('data:image/svg+xml,%3Csvg viewBox=%220 0 180 180%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%223%22/%3E%3C/filter%3E%3Crect width=%22180%22 height=%22180%22 filter=%22url(%23n)%22/%3E%3C/svg%3E')]" />
              <AnimatePresence mode="wait" custom={creationDirection}>
                <motion.div
                  key={`creation-page-${creationIndex}`}
                  custom={creationDirection}
                  initial={{ opacity: 0, rotateY: creationDirection > 0 ? -28 : 28, x: creationDirection > 0 ? 36 : -36 }}
                  animate={{ opacity: 1, rotateY: 0, x: 0 }}
                  exit={{ opacity: 0, rotateY: creationDirection > 0 ? 26 : -26, x: creationDirection > 0 ? -34 : 34 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="flipbook-page-curl relative flex h-full min-h-[490px] origin-left flex-col"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <div className={`flex-1 overflow-hidden rounded-[10px] ${
                    isCreationCover
                      ? "border border-black/8 bg-[#e6e2d8] p-4 shadow-[0_18px_34px_rgba(72,58,41,0.12)]"
                      : "flex min-h-[430px] items-center justify-center bg-transparent p-0"
                  }`}>
                    {isCreationCover ? (
                      <div className="flex h-full min-h-[390px] items-center justify-center rounded-[6px] bg-[#eee7d8] px-8 text-center">
                        <div>
                          <p className="mb-6 font-body text-[10px] uppercase tracking-[0.28em] text-black/34">Flipbook</p>
                          <h4 className="font-heading text-[40px] font-light uppercase leading-tight tracking-[0.14em] text-black/76">
                            My Creations Rendered
                          </h4>
                          <p className="mx-auto mt-6 max-w-[320px] font-body text-[13px] leading-relaxed text-black/48">
                            Turn the pages to browse small experiments and visual fragments.
                          </p>
                        </div>
                      </div>
                    ) : (
                      renderGalleryMedia(
                        creationActiveRow,
                        creationActiveRow.media.type === "video"
                          ? "max-h-[430px] w-full max-w-full rounded-[6px] object-contain"
                          : "max-h-[430px] w-full max-w-full object-contain",
                        "img-gallery-texture-active",
                      )
                    )}
                  </div>
                  <div className="mt-6 flex items-start justify-between gap-6">
                    <h4 className="font-heading text-[24px] font-semibold uppercase tracking-[0.12em] text-black/78" data-testid="text-gallery-texture-caption">
                      {isCreationCover ? "My Creations Rendered" : creationActiveRow.caption}
                    </h4>
                    <span className="shrink-0 font-body text-[10px] uppercase tracking-[0.24em] text-black/38">
                      {isCreationCover ? "cover" : `${String(creationSafeIndex + 1).padStart(2, "0")} / ${String(creationRows.length).padStart(2, "0")}`}
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </div>
    );
  };

  const renderSightMobile = () => {
    const mobileFilmStart = Math.min(
      Math.max(sightSafeIndex - 1, 0),
      Math.max(sightRows.length - 3, 0),
    );
    const mobileFilmRows = sightRows.slice(mobileFilmStart, mobileFilmStart + 3);

    return (
      <div data-gsap="file-box" className="relative mx-auto min-h-[590px] w-full max-w-[390px] overflow-visible rounded-[18px] bg-transparent px-4 py-7">

        <div className="relative z-10 flex flex-col items-center">
          <div data-gsap="file-box-depth" className="relative z-20 h-[104px] w-[320px] max-w-full rounded-[36px] bg-[#171a1d] shadow-[0_18px_34px_rgba(12,18,20,0.24),inset_0_8px_15px_rgba(255,255,255,0.08)]">
            <div className="absolute -left-7 top-6 h-16 w-14 rounded-full bg-[#111417] shadow-[inset_8px_0_14px_rgba(255,255,255,0.08)]" />
            <div className="absolute -right-2 top-3 h-20 w-8 rounded-r-[22px] bg-[#111417]" />
            <div className="absolute inset-x-14 top-4 h-14 rounded-[14px] bg-[linear-gradient(180deg,#e1b82b,#d2a21e)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]" />
            <div className="absolute left-[76px] top-[27px] font-heading text-[14px] font-black uppercase leading-none tracking-[0.08em] text-black/66">LIVING ARCHIVE</div>
            <div className="absolute left-[78px] top-[54px] font-body text-[10px] font-black uppercase tracking-[0.14em] text-black">My Gaze Framed</div>
            <div className="absolute bottom-0 left-16 right-14 flex justify-between font-heading text-[12px] font-black text-white">
              <span className="text-[10px]">PHOTO</span>
              <span>{String(sightSafeIndex + 1).padStart(2, "0")}</span>
            </div>
          </div>

          <motion.div
            key={`mobile-film-${sightSafeIndex}-${sightActiveRow.media.src}`}
            drag="y"
            dragConstraints={{ top: -36, bottom: 36 }}
            onDragEnd={(_, info) => handleSightSwipe(info.offset.y)}
            whileDrag={{ scale: 0.985 }}
            initial={{ opacity: 0, y: sightDirection > 0 ? 36 : -36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 -mt-1 block w-[212px] min-h-[318px] cursor-grab bg-black px-[28px] pb-6 pt-2 opacity-100 shadow-[0_18px_38px_rgba(12,18,20,0.22)] active:cursor-grabbing"
            data-testid="panel-gallery-sight-swipe-mobile"
          >
            <div className="absolute inset-y-0 left-2 flex flex-col justify-around py-3">
              {Array.from({ length: 10 }).map((_, index) => (
                <span key={index} className="block h-2.5 w-3 rounded-[2px] bg-[#e7eef0]" />
              ))}
            </div>
            <div className="absolute inset-y-0 right-2 flex flex-col justify-around py-3">
              {Array.from({ length: 10 }).map((_, index) => (
                <span key={index} className="block h-2.5 w-3 rounded-[2px] bg-[#e7eef0]" />
              ))}
            </div>

            <div className="space-y-2.5">
              {mobileFilmRows.map((row, index) => {
                const actualIndex = mobileFilmStart + index;
                const isSelected = actualIndex === sightSafeIndex;

                return (
                  <button
                    key={`${row.caption}-mobile-${actualIndex}`}
                    type="button"
                    onClick={() => {
                      goToSightIndex(actualIndex);
                      setExpandedSightIndex(actualIndex);
                    }}
                    className={`group relative block w-full border-[5px] border-black bg-[#f8f8f2] transition-all duration-300 ${
                      isSelected ? "scale-[1.03] shadow-[0_0_0_2px_rgba(255,255,255,0.72)]" : "opacity-82 hover:opacity-100"
                    }`}
                    aria-label={`Open ${row.caption}`}
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-white">
                      {renderGalleryMedia(
                        row,
                        "h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]",
                        isSelected ? "img-gallery-sight-mobile-active" : undefined,
                        isSelected ? undefined : "lazy",
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>

          <div className="relative z-20 mt-5 w-full rounded-[17px] border border-white/45 bg-white/38 px-5 py-4 text-center shadow-[0_14px_30px_rgba(54,79,88,0.11)] backdrop-blur-sm">
            <p className="font-body text-[9px] uppercase tracking-[0.25em] text-black/40" data-testid="text-gallery-sight-mobile-instruction">
              pull the film
            </p>
            <h4 className="mt-2 font-heading text-[18px] font-semibold uppercase leading-tight tracking-[0.08em] text-black" data-testid="text-gallery-sight-mobile-caption">
              {sightActiveRow.caption}
            </h4>
            <div className="mt-4 flex items-center justify-center gap-2">
              <button
                type="button"
                data-testid="button-gallery-sight-prev"
                onClick={goToPrevSight}
                disabled={sightSafeIndex === 0}
                className="flex h-10 flex-1 items-center justify-center rounded-full border border-[#d6c8b5] bg-white/58 text-black/62 transition hover:bg-white/78 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <span className="text-base leading-none">↑</span>
              </button>
              <span className="min-w-16 font-body text-[9px] uppercase tracking-[0.18em] text-black/38">
                {String(sightSafeIndex + 1).padStart(2, "0")} / {String(sightRows.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                data-testid="button-gallery-sight-next"
                onClick={goToNextSight}
                disabled={sightSafeIndex === sightRows.length - 1}
                className="flex h-10 flex-1 items-center justify-center rounded-full border border-[#d6c8b5] bg-white/58 text-black/62 transition hover:bg-white/78 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <span className="text-base leading-none">↓</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderTextureMobile = () => (
    <div data-gsap="folder" className="relative mx-auto w-full max-w-[390px]">
      <motion.div
        drag="x"
        dragConstraints={{ left: -42, right: 42 }}
        onDragEnd={(_, info) => handleCreationSwipe(info.offset.x)}
        whileDrag={{ scale: 0.99 }}
        className="relative cursor-grab rounded-[16px] bg-[#d8caba] p-3 shadow-[0_24px_48px_rgba(64,54,42,0.17)] active:cursor-grabbing"
        data-testid="panel-gallery-texture-flipbook-mobile"
      >
        <div className="relative min-h-[470px] overflow-hidden rounded-[12px] border border-black/10 bg-[#fbf7ed] px-5 py-6">
          <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-[linear-gradient(90deg,rgba(70,52,36,0.16),transparent)]" />
          <div className="pointer-events-none absolute inset-0 opacity-[0.12] [background-image:url('data:image/svg+xml,%3Csvg viewBox=%220 0 180 180%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22n%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%223%22/%3E%3C/filter%3E%3Crect width=%22180%22 height=%22180%22 filter=%22url(%23n)%22/%3E%3C/svg%3E')]" />
          <AnimatePresence mode="wait" custom={creationDirection}>
            <motion.div
              key={`creation-mobile-page-${creationIndex}`}
              custom={creationDirection}
              initial={{ opacity: 0, rotateY: creationDirection > 0 ? -24 : 24, x: creationDirection > 0 ? 28 : -28 }}
              animate={{ opacity: 1, rotateY: 0, x: 0 }}
              exit={{ opacity: 0, rotateY: creationDirection > 0 ? 24 : -24, x: creationDirection > 0 ? -26 : 26 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="flipbook-page-curl relative flex min-h-[420px] flex-col"
              style={{ transformStyle: "preserve-3d" }}
            >
              <p className="font-body text-[9px] uppercase tracking-[0.24em] text-black/36">Album two · flipbook</p>
              <div className={`mt-5 flex-1 overflow-hidden rounded-[10px] ${
                isCreationCover
                  ? "border border-black/8 bg-[#e6e2d8] p-3"
                  : "flex min-h-[320px] items-center justify-center bg-transparent p-0"
              }`}>
                {isCreationCover ? (
                  <div className="flex h-[285px] items-center justify-center rounded-[6px] bg-[#eee7d8] px-6 text-center">
                    <div>
                      <h3 className="font-heading text-[27px] font-light uppercase leading-tight tracking-[0.12em] text-black/78">
                        My Creations Rendered
                      </h3>
                      <p className="mt-5 font-body text-[12px] leading-relaxed text-black/48">
                        Swipe to turn the pages.
                      </p>
                    </div>
                  </div>
                ) : (
                  renderGalleryMedia(
                    creationActiveRow,
                    creationActiveRow.media.type === "video"
                      ? "max-h-[320px] w-full max-w-full rounded-[6px] object-contain"
                      : "max-h-[320px] w-full max-w-full object-contain",
                    "img-gallery-texture-mobile-active",
                  )
                )}
              </div>
              <div className="mt-4 flex items-start justify-between gap-4">
                <h4 className="font-heading text-[16px] font-semibold uppercase leading-tight tracking-[0.08em] text-black/78" data-testid="text-gallery-texture-mobile-caption">
                  {isCreationCover ? "My Creations Rendered" : creationActiveRow.caption}
                </h4>
                <span className="shrink-0 font-body text-[9px] uppercase tracking-[0.2em] text-black/38">
                  {isCreationCover ? "cover" : String(creationSafeIndex + 1).padStart(2, "0")}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {[-1, ...creationRows.map((_, index) => index)].map((index) => (
          <button
            key={index}
            type="button"
            onClick={() => goToCreationIndex(index)}
            className={`h-2.5 rounded-full transition-all ${
              creationIndex === index ? "w-7 bg-black/55" : "w-2.5 bg-black/18 hover:bg-black/32"
            }`}
            aria-label={index === -1 ? "Open cover" : `Open page ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );

  const scrollToTop = () => {
    scrollToFace("face-jqdtmp");
  };

  return (
    <div
      ref={tapeBRef}
      id="tape-b"
      className="min-h-screen w-full relative flex flex-col items-center py-20 px-4 md:px-8 overflow-hidden bg-transparent"
    >
      <AnimatePresence>
        {expandedSightRow && (
          <motion.div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-[#101416]/72 px-4 py-8 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onClick={() => setExpandedSightIndex(null)}
          >
            <motion.div
              className="relative max-h-[88vh] w-full max-w-[980px]"
              initial={{ opacity: 0, y: 30, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.98 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setExpandedSightIndex(null)}
                className="absolute -right-2 -top-12 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/12 text-[22px] leading-none text-white transition hover:bg-white/20 md:-right-10 md:-top-10"
                aria-label="Close enlarged photo"
              >
                ×
              </button>
              <div className="overflow-hidden rounded-[18px] border border-white/18 bg-[#f8f5ea] p-3 shadow-[0_34px_80px_rgba(0,0,0,0.34)]">
                {renderGalleryMedia(
                  expandedSightRow,
                  "max-h-[76vh] w-full rounded-[12px] object-contain",
                  "img-gallery-sight-expanded",
                )}
              </div>
              <div className="mt-4 text-center font-body text-[11px] uppercase tracking-[0.22em] text-white/72">
                {expandedSightRow.caption}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay"
        style={{
          backgroundImage: paperNoiseImage,
          backgroundSize: "400px 400px",
        }}
      />
      <div className="w-full max-w-[1280px] mx-auto flex flex-col h-full z-10">
        <motion.div
          className="mb-14 text-center space-y-6"
          initial={{ opacity: 0, y: 34, filter: "blur(5px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          viewport={inViewViewport}
        >
          <h2 className="text-4xl md:text-5xl font-heading font-black text-black uppercase tracking-[0.2em] relative inline-block drop-shadow-sm">
            {blocks.tapeB.header}
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-transparent via-[#b7a4ea] to-transparent opacity-80" />
          </h2>
          <p className="text-sm md:text-base font-body text-black max-w-2xl mx-auto leading-relaxed tracking-wide">
            {blocks.tapeB.intro}
          </p>
        </motion.div>

        <div className="space-y-28">
          <section className="space-y-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-black/38">
                  <ImageIcon className="h-3.5 w-3.5 text-[#9f8acb]" />
                  <span data-testid="text-gallery-sight-kicker">album one</span>
                </div>
              </div>
            </div>

            <div className="hidden md:block">{renderSightDesktop()}</div>
            <div className="md:hidden">{renderSightMobile()}</div>

          </section>

          <section className="space-y-8">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#eadfce]/80 bg-white/42 px-4 py-2 text-[10px] uppercase tracking-[0.24em] text-black/48 shadow-[0_10px_24px_rgba(0,0,0,0.04)]">
                  <ImageIcon className="h-3.5 w-3.5 text-[#baa27d]" />
                  <span data-testid="text-gallery-texture-kicker">album two</span>
                </div>
              </div>
            </div>

            <div className="hidden md:block">{renderTextureDesktop()}</div>
            <div className="md:hidden">{renderTextureMobile()}</div>

            <div className="flex items-center justify-center gap-3 text-black/70">
              <button
                type="button"
                data-testid="button-gallery-texture-prev-desktop"
                onClick={goToPrevCreation}
                disabled={creationIndex <= -1}
                className="rounded-full border border-[#b7a4ea]/20 bg-white/40 px-5 py-3 text-[11px] font-heading font-bold uppercase tracking-[0.18em] transition hover:bg-white/60 disabled:cursor-not-allowed disabled:opacity-35"
              >
                Previous page
              </button>
              <button
                type="button"
                data-testid="button-gallery-texture-next-desktop"
                onClick={goToNextCreation}
                disabled={creationIndex >= creationRows.length - 1}
                className="rounded-full border border-[#b7a4ea]/20 bg-[#b7a4ea]/10 px-5 py-3 text-[11px] font-heading font-bold uppercase tracking-[0.18em] transition hover:bg-[#b7a4ea]/18 disabled:cursor-not-allowed disabled:opacity-35"
              >
                Next page
              </button>
            </div>
          </section>
        </div>

        <div className="mt-24 mb-16 max-w-2xl mx-auto text-center px-4">
          <p className="text-black font-body text-base md:text-lg leading-relaxed whitespace-pre-line tracking-wide opacity-80">
            {blocks.closingB.content}
          </p>
        </div>

        <div className="pb-24 flex justify-center">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={scrollToTop}
            className="flex flex-col items-center gap-3 group"
            data-testid="button-gallery-eject"
          >
            <div className="w-12 h-12 rounded-full border border-[#b7a4ea]/30 flex items-center justify-center bg-[#b7a4ea]/10 group-hover:bg-[#b7a4ea]/20 group-hover:border-[#b7a4ea]/60 transition-all duration-300">
              <svg
                className="w-5 h-5 text-[#b7a4ea] rotate-180 transform group-hover:-translate-y-1 transition-transform duration-300"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 14l-7 7m0 0l-7-7m7 7V3"
                />
              </svg>
            </div>
            <span className="text-xs font-heading font-bold text-black tracking-[0.2em] group-hover:text-black transition-colors duration-300">
              {blocks.backToTopTitle.content}
            </span>
          </motion.button>
        </div>
      </div>
    </div>
  );
}

function PdfShowcase() {
  const gazeRows = blocks.galleryData.rows.filter((row) => row.album === "gaze");
  const creationRows = blocks.galleryData.rows.filter((row) => row.album === "creation");
  const paperStyle = {
    backgroundColor: "#f2eee3",
    backgroundImage: `url('${publicAsset("/images/backgrounds/warm-paper-texture.png")}')`,
    backgroundSize: "cover",
    backgroundPosition: "center top",
  };

  const sectionStyle: React.CSSProperties = {
    breakInside: "avoid",
    pageBreakInside: "avoid",
  };

  return (
    <main
      className="min-h-screen text-black font-body"
      style={{
        ...paperStyle,
        WebkitPrintColorAdjust: "exact",
        printColorAdjust: "exact",
      }}
    >
      <style>{`
        @page { size: A4 landscape; margin: 10mm; }
        body { background: #f2eee3; }
        .pdf-page { break-after: page; page-break-after: always; }
        .pdf-avoid { break-inside: avoid; page-break-inside: avoid; }
        .pdf-gallery-card img { display: block; }
      `}</style>

      <section className="pdf-page flex min-h-screen flex-col items-center justify-center px-12 py-16">
        <div className="mb-10">
          <CassetteTapePlayer />
        </div>
        <p className="font-heading text-xs tracking-[0.55em] text-black/55">PERSONAL WEB SHOWCASE</p>
        <h1 className="mt-5 text-center font-heading text-5xl font-black tracking-[0.24em]">
          ANNIE ZHAO
        </h1>
        <p className="mt-6 max-w-3xl text-center text-base leading-8 tracking-[0.12em] text-black/70">
          A static archive of both tapes: study and work life, living archive, visual observations, and rendered creations.
        </p>
      </section>

      <section className="px-12 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="pdf-avoid mb-10">
            <p className="font-heading text-xs tracking-[0.45em] text-black/45">TAPE A</p>
            <h2 className="mt-3 font-heading text-5xl font-black tracking-[0.18em]">STUDY & WORK LIFE</h2>
            <p className="mt-5 max-w-3xl text-sm leading-7 tracking-[0.12em] text-black/65">
              A complete text version of the timeline, expanded for reading and sharing.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-5">
            {blocks.timelineData.rows.map((row) => (
              <article
                key={row.id}
                className="pdf-avoid rounded-lg border border-black/10 bg-white/55 p-6 shadow-sm"
                style={sectionStyle}
              >
                <div className="flex items-start justify-between gap-5 border-b border-black/10 pb-4">
                  <div>
                    <p className="font-heading text-xs tracking-[0.28em] text-black/45">{row.location}</p>
                    <h3 className="mt-3 font-heading text-2xl font-black leading-tight tracking-[0.05em]">
                      {row.title}
                    </h3>
                    <p className="mt-2 text-sm font-semibold tracking-[0.08em] text-black/70">{row.subtitle}</p>
                  </div>
                  <p className="shrink-0 text-right font-heading text-sm font-bold tracking-[0.16em] text-black/55">
                    {row.year}
                  </p>
                </div>
                {row.id === "t6" && (
                  <img
                    src={publicAsset("/images/air-dry-assistant-qr.jpg")}
                    alt="Air-Dry Assistant WeChat Mini Program QR Code"
                    className="float-right mb-3 ml-4 mt-5 w-28 rounded-md border border-black/10 bg-white/70 p-1"
                  />
                )}
                <p className="mt-5 whitespace-pre-line text-[12px] leading-6 tracking-[0.07em] text-black/78">
                  {row.details}
                </p>
              </article>
            ))}
          </div>

          <article className="pdf-avoid mt-8 rounded-lg border border-black/10 bg-white/45 p-7" style={sectionStyle}>
            <h3 className="font-heading text-2xl font-black tracking-[0.12em]">Closing Reflection</h3>
            <p className="mt-5 whitespace-pre-line text-sm leading-7 tracking-[0.08em] text-black/75">
              {blocks.closingA.content}
            </p>
          </article>
        </div>
      </section>

      <section className="pdf-page px-12 py-12">
        <div className="mx-auto max-w-6xl">
          <p className="font-heading text-xs tracking-[0.45em] text-black/45">TAPE B</p>
          <h2 className="mt-3 font-heading text-5xl font-black tracking-[0.18em]">LIVING ARCHIVE</h2>
          <p className="mt-6 max-w-4xl whitespace-pre-line text-base leading-8 tracking-[0.1em] text-black/72">
            {blocks.tapeB.intro}
          </p>

          <div className="mt-12 grid grid-cols-2 gap-8">
            <div className="rounded-lg border border-black/10 bg-white/50 p-8">
              <h3 className="font-heading text-3xl font-black tracking-[0.12em]">My Gaze Framed</h3>
              <p className="mt-4 text-sm leading-7 tracking-[0.1em] text-black/65">
                {gazeRows.length} photographs from the living archive.
              </p>
            </div>
            <div className="rounded-lg border border-black/10 bg-white/50 p-8">
              <h3 className="font-heading text-3xl font-black tracking-[0.12em]">My Creations Rendered</h3>
              <p className="mt-4 text-sm leading-7 tracking-[0.1em] text-black/65">
                {creationRows.length} objects, surfaces, images, and experiments gathered as a studio archive.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="px-12 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="pdf-avoid mb-8">
            <p className="font-heading text-xs tracking-[0.45em] text-black/45">ALBUM ONE</p>
            <h2 className="mt-3 font-heading text-4xl font-black tracking-[0.16em]">MY GAZE FRAMED</h2>
          </div>
          <div className="grid grid-cols-3 gap-5">
            {gazeRows.map((row, index) => (
              <figure
                key={`${row.caption}-${index}`}
                className="pdf-gallery-card pdf-avoid rounded-lg border border-black/10 bg-white/60 p-3 shadow-sm"
                style={sectionStyle}
              >
                <img
                  src={row.media.src}
                  alt={row.caption}
                  className="h-44 w-full rounded-md object-cover"
                  loading="eager"
                />
                <figcaption className="mt-3 flex items-center justify-between gap-3 font-heading text-[10px] font-bold uppercase tracking-[0.18em] text-black/65">
                  <span>{row.caption}</span>
                  <span>{String(index + 1).padStart(2, "0")} / {String(gazeRows.length).padStart(2, "0")}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="px-12 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="pdf-avoid mb-8">
            <p className="font-heading text-xs tracking-[0.45em] text-black/45">ALBUM TWO</p>
            <h2 className="mt-3 font-heading text-4xl font-black tracking-[0.16em]">MY CREATIONS RENDERED</h2>
          </div>
          <div className="grid grid-cols-2 gap-6">
            {creationRows.map((row, index) => (
              <figure
                key={`${row.caption}-${index}`}
                className="pdf-gallery-card pdf-avoid rounded-lg border border-black/10 bg-white/60 p-5 shadow-sm"
                style={sectionStyle}
              >
                {row.media.type === "video" ? (
                  <div className="flex h-64 w-full flex-col items-center justify-center rounded-md bg-[#141414] text-center text-white">
                    <p className="font-heading text-xs tracking-[0.35em] text-white/45">VIDEO</p>
                    <p className="mt-4 max-w-sm font-heading text-2xl font-black tracking-[0.08em]">{row.caption}</p>
                    <p className="mt-4 text-xs tracking-[0.2em] text-white/45">{row.media.src}</p>
                  </div>
                ) : (
                  <img
                    src={row.media.src}
                    alt={row.caption}
                    className="h-64 w-full rounded-md object-contain"
                    loading="eager"
                  />
                )}
                <figcaption className="mt-4 flex items-center justify-between gap-3 font-heading text-xs font-bold uppercase tracking-[0.18em] text-black/65">
                  <span>{row.caption}</span>
                  <span>{String(index + 1).padStart(2, "0")} / {String(creationRows.length).padStart(2, "0")}</span>
                </figcaption>
              </figure>
            ))}
          </div>

          <article className="pdf-avoid mt-10 rounded-lg border border-black/10 bg-white/45 p-7" style={sectionStyle}>
            <h3 className="font-heading text-2xl font-black tracking-[0.12em]">Closing Note</h3>
            <p className="mt-5 whitespace-pre-line text-sm leading-7 tracking-[0.08em] text-black/75">
              {blocks.closingB.content}
            </p>
          </article>
        </div>
      </section>
    </main>
  );
}

export default function Home() {
  const isPdfExport =
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("export") === "pdf";

  if (isPdfExport) {
    return <PdfShowcase />;
  }

  return (
    <main
      className="w-full relative min-h-screen"
      style={{
        backgroundColor: "#f2eee3",
        backgroundImage: `url('${publicAsset("/images/backgrounds/warm-paper-texture.png")}')`,
        backgroundSize: "cover",
        backgroundPosition: "center top",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
      }}
    >
      <div
        className="fixed inset-0 pointer-events-none z-0 hidden"
        style={{
          backgroundImage:
            "radial-gradient(circle at 8% 8%, rgba(31,70,168,0.18) 0 3px, transparent 4px), radial-gradient(circle at 24% 3%, rgba(230,124,55,0.2) 0 3px, transparent 4px), radial-gradient(circle at 52% 11%, rgba(118,150,66,0.18) 0 4px, transparent 5px), radial-gradient(circle at 74% 8%, rgba(31,70,168,0.24) 0 5px, transparent 7px), radial-gradient(circle at 92% 18%, rgba(230,124,55,0.2) 0 4px, transparent 6px), radial-gradient(circle at 18% 42%, rgba(31,70,168,0.16) 0 4px, transparent 6px), radial-gradient(circle at 62% 34%, rgba(230,124,55,0.18) 0 5px, transparent 7px), radial-gradient(circle at 82% 58%, rgba(118,150,66,0.16) 0 5px, transparent 7px), radial-gradient(circle at 10% 78%, rgba(31,70,168,0.22) 0 6px, transparent 8px), radial-gradient(circle at 44% 86%, rgba(31,70,168,0.2) 0 5px, transparent 7px), radial-gradient(circle at 76% 84%, rgba(230,124,55,0.16) 0 4px, transparent 6px), linear-gradient(115deg, rgba(255,255,255,0.7), rgba(255,255,255,0) 24%), linear-gradient(135deg, #fbf8ed 0%, #f5f0e2 50%, #eee6d5 100%)",
          backgroundSize:
            "360px 360px, 420px 420px, 520px 520px, 470px 470px, 390px 390px, 430px 430px, 500px 500px, 460px 460px, 520px 520px, 430px 430px, 480px 480px, cover, cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          opacity: 0.96,
        }}
      />
      <div
        className="fixed inset-0 pointer-events-none z-0 hidden"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 320 320' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='fiber'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.035 0.18' numOctaves='5' seed='8'/%3E%3CfeColorMatrix values='0 0 0 0 0.42 0 0 0 0 0.38 0 0 0 0 0.28 0 0 0 .16 0'/%3E%3C/filter%3E%3Crect width='320' height='320' filter='url(%23fiber)'/%3E%3C/svg%3E\")",
          backgroundSize: "520px 520px",
          filter: "blur(0.35px)",
        }}
      />
      <div
        className="fixed inset-0 pointer-events-none z-0 hidden"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 220 220' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='paper'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='matrix' values='0 0 0 0 0.58 0 0 0 0 0.52 0 0 0 0 0.4 0 0 0 .2 0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23paper)'/%3E%3C/svg%3E\")",
          backgroundSize: "210px 210px",
        }}
      />
      <div className="relative z-10 w-full h-full">
        <DesktopFace />
        <TapeAFace />
        <TapeBFace />
      </div>
    </main>
  );
}

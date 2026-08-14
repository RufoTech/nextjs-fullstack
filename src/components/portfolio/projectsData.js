// projectsData — AZ ana dil, EN/TR genişletilebilir
// Hər layihə slug üzərindən /projects/[slug] routuna bağlanır
// Şəkil: /projects/<slug>.png — yoxdursa gradient placeholder göstərilir
// Yeni layihə əlavə etmək üçün sadəcə bu massivə obyekt push et —
// PlanetProjectsSection avtomatik track hündürlüyü və timeline-ı hesablayır (Q1).

export const projectsData = [
  {
    slug: "carrent",
    image: "/projects/carrent.png",
    href: "/projects/carrent",
    i18n: {
      az: {
        title: "Carrent — Avtomobil İcarəsi Platforması",
        category: "Web Platform",
        description:
          "Premium avtomobil icarəsi üçün minimal, sürətli və konversiya odaklı veb təcrübəsi. Rezervasiya axını 3 addımda tamamlanır.",
      },
      en: {
        title: "Carrent — Car Rental Platform",
        category: "Web Platform",
        description:
          "Minimal, fast and conversion-focused web experience for premium car rentals. Booking flow completes in 3 steps.",
      },
      tr: {
        title: "Carrent — Araç Kiralama Platformu",
        category: "Web Platform",
        description:
          "Premium araç kiralama için minimal, hızlı ve dönüşüm odaklı web deneyimi. Rezervasyon 3 adımda tamamlanır.",
      },
    },
    highlights: [
      { label: "Müştəri", value: "Carrent" },
      { label: "İl", value: "2025" },
      { label: "Nəticə", value: "+180% rezervasiya" },
    ],
    tech: ["Next.js", "Three.js", "Stripe", "Tailwind"],
    year: "2025",
  },
  {
    slug: "jobit",
    image: "/projects/jobit.png",
    href: "/projects/jobit",
    i18n: {
      az: {
        title: "Jobit — İş Axtarışı Ekosistemi",
        category: "SaaS • AI",
        description:
          "AI dəstəkli vakansiya eşləşdirmə, real-time bildirişlər və namizəd analitikası ilə iş axtarışını yenidən quran platforma.",
      },
      en: {
        title: "Jobit — Job Search Ecosystem",
        category: "SaaS • AI",
        description:
          "AI-powered job matching, real-time notifications and candidate analytics — rebuilt job search experience.",
      },
      tr: {
        title: "Jobit — İş Arama Ekosistemi",
        category: "SaaS • AI",
        description:
          "AI destekli eşleşme, gerçek zamanlı bildirimler ve aday analitiği ile iş arama deneyimini yeniden kuran platform.",
      },
    },
    highlights: [
      { label: "Müştəri", value: "Jobit Inc." },
      { label: "İl", value: "2024" },
      { label: "Nəticə", value: "+240% engagement" },
    ],
    tech: ["Next.js", "Framer Motion", "AI", "PostgreSQL"],
    year: "2024",
  },
  {
    slug: "tripguide",
    image: "/projects/tripguide.png",
    href: "/projects/tripguide",
    i18n: {
      az: {
        title: "TripGuide — Səyahət Bələdçisi",
        category: "Mobile • Web",
        description:
          "Marşrut planlama, offline xəritələr və yerli tövsiyələr — səyahətçilər üçün hər şey bir tətbiqdə toplandı.",
      },
      en: {
        title: "TripGuide — Travel Companion",
        category: "Mobile • Web",
        description:
          "Itinerary planning, offline maps and local tips — everything travelers need in one app.",
      },
      tr: {
        title: "TripGuide — Seyahat Rehberi",
        category: "Mobile • Web",
        description:
          "Rota planlama, çevrimdışı haritalar ve yerel öneriler — gezginler için her şey tek uygulamada.",
      },
    },
    highlights: [
      { label: "Müştəri", value: "TripGuide" },
      { label: "İl", value: "2025" },
      { label: "Nəticə", value: "4.8 ★ 12k rəy" },
    ],
    tech: ["React Native", "Next.js", "Mapbox", "Supabase"],
    year: "2025",
  },
];

// Helper — locale-a görə lokallaşdırılmış layihəni qaytarır
export function getLocalizedProjects(locale = "az") {
  return projectsData.map((p) => ({
    ...p,
    title: p.i18n[locale]?.title ?? p.i18n.az.title,
    category: p.i18n[locale]?.category ?? p.i18n.az.category,
    description: p.i18n[locale]?.description ?? p.i18n.az.description,
  }));
}

export function getProjectBySlug(slug) {
  return projectsData.find((p) => p.slug === slug) || null;
}

// Dinamik timeline — N-ə görə pəncərə hesabı (Rev.1 Q1) — FIX: overlap & spec 10-40/35-70/65-95
// Kartlar boşluq olmadan ardıcıl görünməli, spec-ə uyğun overlap ilə
export function getCardWindow(index, total) {
  // N=3 üçün spec-ə tam uyğun preset (istək: 10-40, 35-70, 65-95)
  if (total === 3) {
    const presets = [
      [0.07, 0.13, 0.30, 0.42], // Kart1: 7% giriş → 30-42% çıxış (overlap 35-42)
      [0.32, 0.38, 0.58, 0.72], // Kart2: 32% giriş (overlap) → 58-72% çıxış
      [0.62, 0.70, 0.86, 0.96], // Kart3: 62% giriş (overlap) → 86-96% çıxış
    ];
    return presets[index] || presets[0];
  }
  // Dinamik N>3 üçün overlap'lı pəncərə: hər seqment +0.08 taşırma
  const seg = 1 / total;
  const start = index * seg;
  const end = (index + 1) * seg + 0.08; // overlap
  return [
    Math.max(0, start + 0.03),
    Math.min(1, start + 0.11),
    Math.max(0, Math.min(1, end - 0.13)),
    Math.min(1, end - 0.03),
  ];
}

// Orbit pozisiyası — N-ə görə polar paylama, desktop üçün
// Qaytarır: { top, left/right, rotate, z }
export function getOrbitPosition(index, total) {
  // Rev.1 sabit 3-lük üçün əl ilə tənzimlənmiş premium pozisiyalar
  const presets = [
    { top: "16%", left: "7%", rotate: "-4.5deg", z: 2, tz: -18 },
    { top: "30%", right: "5%", rotate: "3deg", z: 3, tz: 22 },
    { bottom: "12%", left: "12%", rotate: "-2deg", z: 1, tz: -8 },
  ];
  if (total === 3 && presets[index]) return presets[index];
  // Dinamik N üçün dairəvi paylama (saat yönü spiral)
  const angle = (index / total) * Math.PI * 1.7 - Math.PI * 0.85;
  const radius = 38; // %
  const cx = 50 + Math.cos(angle) * radius;
  const cy = 50 + Math.sin(angle) * 0.62 * radius;
  // Ekran kənarına sıxışmamaq üçün clamp
  const clampedLeft = Math.max(4, Math.min(62, cx));
  const rotate = `${(index % 2 === 0 ? -1 : 1) * (2 + (index % 3))}deg`;
  return {
    top: `${Math.max(8, Math.min(78, cy))}%`,
    left: `${clampedLeft}%`,
    rotate,
    z: index % 2 === 0 ? 2 : 3,
    tz: index % 2 === 0 ? -12 : 18,
  };
}

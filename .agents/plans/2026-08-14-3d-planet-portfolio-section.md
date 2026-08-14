# 3D Planet Portfolio Section — Implementation Plan

**Tarih:** 2026-08-14 — **Rev.1** (kullanıcı 8 soru yanıtına göre güncellendi)
**Kaynak:** `nextjs-fullstack/` — Hero altı, `public/planet/scene.gltf` merkezli premium scroll-driven bölüm
**Durum:** Plan Rev.1 — İkinci onay bekleniyor (kod değişikliği yapılmadı)
**Değişim özeti:** Q1 dinamik kart, Q2 placeholder, Q3 `/projects/[slug]`, Q4 AZ+i18n, Q5 360°/0.6s easing, Q6 mobil planet kalır, Q7 minimal orbit, Q8 Contact+footer akışı eklendi

---

## 1) Goal — Ne Yapılacak? (Rev.1)

Hero (`nextjs-fullstack/src/app/page.js:170-312`) bitiminden hemen sonra gelen, sayfanın **merkezinde tek bir 3D gezegen (ana kahraman)** ve onun **etrafında portfolio universe olarak orbitte N şık proje kartı** barındıran, **scroll-progress'e bağlı saat yönünde (↻) 360° cinematic dönüş** ile çalışan premium portfolyo bölümü.

> **Anladığımı teyit (Rev.1):** Evet — isteğin net ve 8 yanıtla kesinleşti. Sürekli dönen `autoRotate` değil; `scrollYProgress 0→1 ⇒ planet.rotation.y 0→2π` eşleşmesi + **0.6s smooth easing** ile durma. Kartlar gezegenden **daha küçük, dominant değil** — gezegenin arkasında/önünde farklı derinlik ve açılarda, referans eskizdeki gibi dengeli, **projectsData uzunluğuna göre otomatik pencere hesaplayan dinamik timeline** ile sırayla girip çıkıyor. Her kartta PNG mockup + ad (AZ) + kısa açıklama + metrikler + tech badge + "Projeyi İncele" → `/projects/[slug]`. Hero altı, **N'e göre `h-[calc(100vh*1.05*N+80vh)]` dinamik track** (3 kart ≈ 395vh), sticky viewport, soft/lüks koyu tema (`#050708`), mobilde planet küçülerek kalır.

---

## 2) Success Criteria — Ne Olursa "Bitti" Sayılır?

| # | Kriter | Ölçüm |
|---|--------|-------|
| S1 | Hero altına `PlanetProjectsSection` ekli, sonrası Contact → Footer akışı, koyu `#050708` sürekliliği | `page.js` render, manuel scroll |
| S2 | Gezegen **tam merkezde kahraman**, `0→1` scroll'da **tam 360° (2π) saat yönü** dönüş, durunca **0.6s cinematic easing** (spring mass/damping) | `smoothProgress` spring + `useFrame` lerp ölçümü |
| S3 | N kart **dinamik pencerelerde** (N=3 → ~10-42%/30-72%/60-97%, N artınca otomatik yeniden hesap) `opacity/scale/translateZ/perspective/rotateZ` ile girip çıkıyor; kartlar gezegenden **küçük** | `getCardWindow(i,N)` + `useTransform` |
| S4 | Her kartta: PNG (placeholder hazır), ad (AZ), kısa açıklama, metrik, tech badge, CTA → `/projects/[slug]` | `projectsData.js` AZ + `slug` şeması + `ProjectCard.jsx` |
| S5 | Desktop tam orbit, tablet sade orbit, **mobilde planet küçülmüş kalır + orbit kapalı + kartlar dikey stack** | 375/768/1024/1440 breakpoint |
| S6 | `next build` / `next dev` hatasız, SSR-safe `dynamic(ssr:false)`, `public/projects/` klasörü mevcut | `npm run build` log |
| S7 | `prefers-reduced-motion` destekli, sadece görünür kartlar animasyonlu, mobilde ağır efektler kapalı | Rendering emülasyonu + FPS |
| S8 | HelveticaNeue + `#001011/#050708` palet tutarlı, orbit **ince/minimal**, yıldız **çok az**, AI-slop anti-pattern yok | Taste kontrol listesi |
| S9 | `projectsData` uzatılınca **kod değişmeden** çalışır (dinamik N) | 6 elemanlı test verisi |

---

## 3) Context And Current Facts — Mevcut Durum (Grounded)

**Proje iskeleti:**
- `nextjs-fullstack/package.json` — `next@16.3.1`, `react@19.2.8`, `three@0.185.1`, `@react-three/fiber@9.7.0`, `@react-three/drei@10.7.8`, `framer-motion@13.1.0` **zaten kurulu**. Yeni bağımlılık gerekmez.
- `nextjs-fullstack/src/app/page.js:1` — `"use client"`; Hero `hero-wrapper` içinde `hero-container` (`globals.css:90-151`) `calc(100vh - 8px)` + `header-image.png` cover. Tüm sayfa tek `Home` fonksiyonunda, sticky/fixed yok (portfolio için eklenecek).
- `nextjs-fullstack/src/app/globals.css:48-55` — Renk tokenları: `--color-primary:#001011`, `--color-white:#ffffff`. Yazı tipi: `HelveticaNeue-*` (@font-face 8 ağırlık). Arkaplan `background-color:#000` (body) ve hero içi `#001011`. Yeni bölüm bu paleti devam ettirecek.
- `nextjs-fullstack/src/app/layout.js` — `lang="en"`, `metadata.title:"SHI Studio - Hero"`; Hero metni Azerbaycanca (Müasir veb...), dil seçici EN/AZ/TR.

**3D varlıklar:**
- `nextjs-fullstack/public/planet/scene.gltf` (10 KB) + `scene.bin` (1.6 MB) + `textures/Planet_baseColor.png` (613 KB) + `Clouds_baseColor.png` (714 KB). `nodes:7`, `meshes:2` (`Clouds_1`, `Planet_2`) — iki katmanlı küre, bulut ayrı mesh (verilen glTF'ten doğrulandı).
- Referans örnek kod `assets/3d_model/EarthCanvas.jsx:1-50` — `Canvas frameloop="demand"`, `OrbitControls autoRotate`, `scale:2.5`, `camera fov:45 pos:[-4,3,6]`. **Mevcut kod scroll-bağlı değil**, `autoRotate` kullanım dışı bırakılacak.
- `assets/3d_model/canvasLoader.css` + `Loader.jsx` — hazır yüklenme spinner'ı, yeniden kullanılabilir.
- `public/images/header-image.png` (1.07 MB) ve `public/images/1e8377fd-...png` (1.07 MB, 2048×1116) — soyut loop görseli; projenin değil, hero arkaplan dokusu.

**Eksikler:**
- `src/components/` klasörü yok (`ls nextjs-fullstack/src` sadece `app/` döndürdü).
- `public/projects/` yok, proje PNG'leri yok (`carrent.png` vb. verilen planın varsayımı, ama repo'da mevcut değil).
- `projectsData.js`, `PlanetCanvas.jsx`, `PlanetProjectsSection.jsx` yok — sıfırdan yazılacak.
- El çizimi referans eskiz dosyası repo'da ayrı bir görsel olarak bulunamadı; `1e8377fd...png` soyut loop ama eskizdeki ok yönü ve 3-nokta orbit mantığı metinden çıkarılıyor.

---

## 4) Constraints And Non-goals

**Kısıtlar:**
- Next.js 16 App Router + React 19 uyumu zorunlu (`"use client"` + `dynamic` ile SSR kapatma).
- Mevcut `three/drei/fiber/framer-motion` sürümleriyle kalınacak; `gsap ScrollTrigger` gibi yeni kütüphane eklenmeyecek (karar: Key Decisions'da gerekçelendirildi).
- `frameloop` `demand` vs `always` dengesi — scroll-driven animasyon için `always` gerekli ama görünmezken durdurma şart.
- `globals.css`'teki HelveticaNeue ve `#001011` palet korunacak; yeni bölüm ayrı tema yaratmayacak.
- Erişilebilirlik: `prefers-reduced-motion: reduce` varsa dönüş ve kart parallax azaltılacak/kapatılacak.

**Non-goals (bu plan kapsamı dışında):**
- CMS / API entegrasyonu — veri statik `projectsData.js`'te.
- Gerçek proje görsellerinin tasarımı — placeholder veya mevcutsa `public/images`'tan kullanım.
- SEO için ayrı `/projects/[slug]` sayfaları — sadece CTA linki (`href`).
- Planet modelinin yeniden modellenmesi / texture değişimi.

---

## 5) Key Decisions — Kritik Kararlar ve Nedenleri

| Karar | Seçilen (Rev.1) | Reddedilen Alternatif | Gerekçe |
|-------|---------|----------------------|---------|
| **Scroll → dönüş bağlama** | `framer-motion` `useScroll({target, offset})` + `useSpring({stiffness:55, damping:18, mass:0.9})` → **0.6s cinematic easing** + `useFrame` `lerp(current, target*2π, 0.045)` | `GSAP ScrollTrigger` veya `IntersectionObserver` | Zaten `framer-motion@13.1.0` kurulu; `spring mass:0.9` ile 0.6s sönüm doğal. GSAP ek yük. `lerp 0.045` + spring çifte yumuşatma = premium hiss. |
| **Planet rotasyon ekseni** | `rotation.y = smoothProgress * Math.PI * 2` — **tam 360° (2π)** pozitif (saat yönü) | `0.9 tur (324°)` veya `1.5 tur` | Kullanıcı Rev.1'de **360° ideal** dedi; 324° natamam, 540° fazla. `2π` net ve matematiksel olarak temiz. Bulut `*1.18` hızla parallax. |
| **Dinamik kart timeline** | `getCardWindow(i,N)` — `segment=1/N`, `overlap=0.11`, her kart ` [i*segment+0.08, i*segment+0.16, (i+1)*segment-0.12, (i+1)*segment-0.04] ` clamp 0-1 | Sabit 3'lü hardcode `[0.10,0.18,0.32,0.42]` | Q1: 4-6 karta çıkınca kod değişmemeli. Dinamik formül N'e göre pencereleri yeniden böler, çakışma payı sabit kalır. |
| **Canvas yaşam döngüsü** | `next/dynamic(...,{ssr:false})` + `frameloop="always"` ama `useFrame` içinde `if(!isInView) return` + mobilde `dpr [1,1.4]` | `frameloop="demand"` | Scroll her frame'i ister; `demand` manuel `invalidate` ister. Görünmezken early return ile pil korunur. Q6 mobil ağır efekt kapalı. |
| **Kart animasyon tekniği** | `useTransform(progress, window, [0,1,1,0])` → `opacity, y, scale, translateZ, rotateZ` + `perspective:900px` | Sadece CSS `@keyframes` | Q "3D depth → translateZ/perspective/scale/opacity" ve "yumşaq opacity+translate, həddindən artıq fade-up yox" — `translateZ` ile gerçek derinlik, `y` sadece 28px (abartısız). |
| **Orbit yerleşimi** | Desktop: `absolute` + `perspective` — Kartlar gezegenden **küçük** `w-[320px] md:w-[360px]` (gezegen 640px), Kart1 `top:16% left:7% rotate:-5deg z:2`, Kart2 `top:40% right:5% rotate:3.5deg z:3`, Kart3 `bottom:12% left:12% rotate:-2deg z:1`; Tablet: aynı ama `scale 0.88`; Mobil: orbit **kapalı**, planet `h-[36vh] md:h-[44vh]` küçülmüş, kartlar `flex-col gap-4` stack | Gerçek 3D `<Html>` orbit | Q7: planet kahraman, kartlar küçük; `<Html>` metin bulanıklaştırır. 2D overlay + `perspective` en keskin. Q6 mobilde planet kalır ama orbit yok. |
| **Blur / glass** | `backdrop-blur-[12px] bg-white/[0.06] border-white/10` sadece kartlarda | Her yüzeye glass | Taste: her yüzeye blur = AI tell. Sadece kartlarda, ince. |
| **Orbit çizgisi & yıldız** | **Minimal:** 1 adet ince `border-white/[0.07] border-dashed` elips `opacity 0.45`, 12 yıldız `w-[1.5px] opacity 0.35` twinkle | Dominant halka + 40 yıldız | Q7: "incə, minimalist, demək olar ki, hiss olunmayan" — orbit sadece ipucu, odak planet+kart. |
| **Işıklandırma** | `Ambient 1.1` + `Directional [4,2,5] 1.5` + `Point [-3,-2,-4] 0.5` | HDR Environment | Model zaten pişmiş; HDR maliyetli. |
| **Veri kaynağı & i18n** | `projectsData.js` — `export const projectsData = { az: [...], en: [...], tr: [...] }` veya `[{slug, i18n:{az:{title,desc}, en:{...}}}]` + `public/projects/{slug}.png` placeholder pattern + `slug` → `/projects/[slug]` | Hardcode Türkçe tek dil veya fetch | Q2/Q4: AZ ana dil, EN/TR genişletilebilir; Q3: `/projects/[slug]` yönlendirme hazır. Görsel yoksa `onError` ile gradient placeholder. Q2 Unsplash yok. |
| **Bölüm akışı** | `Hero → PlanetPortfolio → Contact → Footer`, arkaplan `#050708` süreklilik, bölümler arası `border-t border-white/[0.06]` veya `bg-gradient` tonal geçiş, `rounded:12px` sadece kart/container'da | Hero sonrası beyaz bölüme geçiş | Q8: `Selected Work` tekrar yok, koyu devam, ani beyaz kırılması yok. |

---

## 6) Recommended Approach — Önerilen Mimari

### 6.1 Genel Akış (Rev.1 — Dinamik N)

```
page.js (Hero) — hero-wrapper
  └─ <PlanetProjectsSection>          ← h-[calc(100vh*1.05*N+80vh)] dinamik track + sticky viewport
       ├─ <div sticky>               ← top-0 h-screen overflow-hidden relative bg-[#050708]
       │    ├─ <PlanetCanvas progress={smoothProgress}>  ← Three.js Canvas (center, hero 640px → mobil 280px)
       │    ├─ <OrbitRingDecor minimal /> ← 1 ince elips (border-white/[0.07] dashed) + 12 yıldız (opacity 0.35)
       │    ├─ <ProjectCard i=0 ...>  ← motion.div absolute, w-[320px]/[360px] — gezegenden küçük
       │    ├─ <ProjectCard i=1 ...>  ← translateZ/perspective/scale/opacity
       │    ├─ <ProjectCard i=...>
       │    └─ <OrbitNavigation progress activeIndex total /> ← 01 / N + dikey progress bar
       └─ (track kendisi spacer; sonrası Contact + Footer koyu devam)
  └─ <ContactSection />               ← [FUTURE] ayrı iş, bu planda sadece akış korunur
  └─ <Footer />
```

### 6.2 Scroll Mekaniği Detayı (Rev.1 — 360° + 0.6s Cinematic)

```js
// PlanetProjectsSection.jsx
const containerRef = useRef(null);
const N = projects.length; // dinamik
const { scrollYProgress } = useScroll({
  target: containerRef,
  offset: ["start start", "end end"], // N'e göre uzayan track boyunca 0→1
});
// 0.6s easing için spring — stiffness düşük, mass yüksek
const smoothProgress = useSpring(scrollYProgress, { stiffness: 55, damping: 18, mass: 0.9 });
// PlanetCanvas içinde:
// targetY = smoothProgress.get() * Math.PI * 2  // 0→2π (360°)
// planet.rotation.y = THREE.MathUtils.lerp(currentY, targetY, 0.045) // ek yumuşatma
```

- `PlanetCanvas` `smoothProgress` (MotionValue) alır; `useFrame` içinde `lerp` — **saat yönü pozitif Y**.
- Bulut: `clouds.rotation.y = planetY * 1.18` + `clouds.rotation.y += 0.00012` idle drift (çok ince).
- Float: `planet.position.y = sin(t*0.22)*0.06` — sadece desktop/tablet, mobilde kapalı (Q6 performans).
- `prefers-reduced-motion: reduce` → `targetY = p * Math.PI * 0.6` (yalnız %30 dönüş) + float kapalı.

### 6.3 Kart Görünürlük Pencereleri — Dinamik Formül (Rev.1)

```js
function getCardWindow(i, N) {
  const seg = 1 / N;
  const overlap = 0.11;
  // her kart kendi segmentinde: in 0.08, hold, out 0.08
  const start = i * seg;
  const end = (i + 1) * seg;
  return [
    Math.max(0, start + 0.06),          // fade in start
    Math.min(1, start + 0.14),          // fully visible
    Math.max(0, end - 0.14),            // hold end
    Math.min(1, end - 0.04),            // fade out end
  ];
}
// N=3 → [0.06,0.14,0.19,0.29], [0.39,0.47,0.52,0.62], [0.72,0.80,0.85,0.96]
// N=5 → seg 0.20, 5 pencere otomatik
// N=6 → seg ~0.166, 6 pencere — track yüksekliği de artar, çakışma korunur
```
- `useTransform(progress, window, [0,1,1,0])` → `opacity`; `y: [24,0,0,-18]` (yumşaq, 40 değil); `scale:[0.94,1,1,0.96]`; `translateZ:[ -80→0→0→40 ]` + parent `perspective:900px`.
- Sadece aktif penceredeki kartlar `will-change: transform, opacity` ile render; diğerleri `display:none` optimizasyonu (opsiyonel `useInView` threshold).

### 6.4 Dosya Yerleşimi (Rev.1 — i18n + slug + placeholder)

```
nextjs-fullstack/
├── public/
│   ├── planet/                          # mevcut — dokunulmaz
│   └── projects/                        # [NEW] placeholder PNG'ler (gradient fallback hazır)
│       ├── .gitkeep
│       ├── carrent.png                  # [PLACEHOLDER] sonra gerçek PNG ile replace
│       ├── jobit.png
│       └── tripguide.png
└── src/
    ├── app/
    │   ├── page.js                      # [MODIFY] import PlanetProjectsSection
    │   ├── projects/
    │   │   └── [slug]/page.js           # [NEW][STUB] /projects/carrent vb. detail — minimal
    │   └── globals.css                  # [MODIFY] ~75 satır planet-portfolio stilleri
    └── components/
        └── portfolio/                   # [NEW] klasör
            ├── PlanetProjectsSection.jsx # dinamik N + useScroll + responsive switch
            ├── PlanetCanvas.jsx          # 360° lerp + reduced-motion
            ├── ProjectCard.jsx           # translateZ/perspective + i18n prop
            ├── OrbitNavigation.jsx       # 01/N + progress bar
            ├── OrbitRingDecor.jsx        # [NEW] minimal halka+yıldız (ayrı, isterse inline)
            └── projectsData.js           # i18n: { az:[...], en:[...] } veya slug bazlı
```

---

## 7) Work Plan — Adım Adım İş Paketleri

### Phase 0 — Hazırlık (0.5 gün) — Rev.1 Q2/Q4 netleşti
- **W0.1** `public/projects/` oluştur + `.gitkeep` + 3 placeholder (basit CSS gradient + `onError` fallback) — Unsplash yok (Q2).
- **W0.2** `projectsData.js` i18n şeması kilitle: `[{slug:"carrent", image:"/projects/carrent.png", i18n:{az:{title,category,description}, en:{...}, tr:{...}}, highlights:[{label,value}], tech:[], href:"/projects/carrent"}]` — dil anahtarlı, gelecekte `locale` ile seçilecek (Q4 AZ ana).
- **Validasyon:** `ls public/projects` + `projectsData.js` import testi.

### Phase 1 — Veri ve İskelet (0.5 gün)
- **W1.1** `src/components/portfolio/projectsData.js` — 3 mock proje AZ içerikli (örn. "Carrent — Avtomobil İcarəsi Platforması", "Jobit — İş Axtarışı Ekosistemi", "TripGuide — Səyahət Bələdçisi"), `slug` + `i18n.az` + highlights + tech.
- **W1.2** `globals.css`'e token'lar: `--portfolio-bg:#050708`, `--orbit-line:rgba(255,255,255,0.07)`, minimal orbit `border-dashed`, 12 yıldız `twinkle` keyframe (opacity 0.35), kart `backdrop-blur` + `border-white/10` (Tailwind @apply yok, düz CSS).
- **Validasyon:** `npm run build` — CSS parse hatası yok.

### Phase 2 — 3D Canvas (1 gün) — En riskli adım (Rev.1 360° + 0.6s)
- **W2.1** `PlanetCanvas.jsx`:
  - `useGLTF("/planet/scene.gltf")` + `useGLTF.preload`.
  - İki mesh ayır: `planetRef` (Planet_2) ve `cloudsRef` (Clouds_1) — `scene.traverse`.
  - `Canvas` props: `dpr={[1,1.6]} desktop / [1,1.4] mobil`, `camera:{fov:38, pos:[0,0.6,3.8]}`, `gl:{antialias:true, alpha:true, powerPreference:"high-performance"}`, `shadows:false`.
  - Işıklar: `ambient 1.1`, `directional [4,2,5] 1.5`, `point [-3,-2,-4] 0.5` (sıcak, dominant değil).
  - `useFrame`: `targetY = smoothProgress.get() * Math.PI*2` (360°) + `lerp(current, target, 0.045)`; bulut `*1.18`; float `sin(t*0.22)*0.06` sadece `!isMobile`; `reducedMotion` ise `target*0.3` ve float kapalı.
  - `Suspense fallback={<CanvasLoader/>}` + `Preload all`.
- **W2.2** SSR izolasyonu: `dynamic(()=>import('./PlanetCanvas'),{ssr:false, loading:()=><div className="planet-fallback h-[40vh] bg-[#050708] animate-pulse"/>})`.
- **Validasyon:** `npm run dev` → Network `scene.bin 200`, Canvas'ta gezegen net, `rotation.y` 0→6.28 rad scroll ile, console temiz.

### Phase 3 — Scroll Track + Orbit Layout (1 gün) — Rev.1 Dinamik N + Minimal Orbit
- **W3.1** `PlanetProjectsSection.jsx`:
  - Dış `section ref={containerRef} style={{height: `calc(100vh * ${1.05*N} + 80vh)`}} className="planet-portfolio-track relative bg-[#050708]"` — N=3 → ~395vh, N=6 → ~710vh.
  - İç `div.sticky top-0 h-screen overflow-hidden flex items-center justify-center`.
  - `useScroll({target:containerRef, offset:["start start","end end"]})` + `useSpring({stiffness:55,damping:18,mass:0.9})` (0.6s).
  - Planet wrap: `absolute inset-0 flex items-center justify-center pointer-events-none md:pointer-events-auto` — Canvas `w-[88vw] h-[36vh] md:w-[560px] md:h-[560px] lg:w-[640px] lg:h-[640px]` (kartlardan büyük).
  - Dekor: `<OrbitRingDecor />` — tek elips `border border-dashed border-white/[0.07] rounded-[50%]` + 12 yıldız `w-[1.5px] h-[1.5px] bg-white/35` twinkle (opacity 0.35, minimal — Q7).
  - Kartlar: `projects.map((p,i) => <ProjectCard project={p} index={i} total={N} progress={smoothProgress} />)` + `getCardWindow(i,N)` içinde.
- **W3.2** Responsive: `useMediaQuery("(max-width:768px)")` — **mobilde planet küçülmüş kalır** `h-[32vh]` + float/orbit kapalı + `dpr clamp`, kartlar `position:static flex-col gap-4 px-4` stack; tablet `(768-1024)` orbit aynı ama `scale 0.88` ve `perspective 700px` (Q6).
- **Validasyon:** Scroll 0→100% planet 0→360°, kart pencereleri N'e göre kaymadan çalışıyor; mobilde orbit çizgisi tek ve soluk, planet görünür.

### Phase 4 — ProjectCard + OrbitNavigation (1 gün) — Rev.1 translateZ + AZ + /projects/[slug]
- **W4.1** `ProjectCard.jsx`:
  - Props: `{project, index, total, progress, locale="az"}`. İçerik `project.i18n[locale] ?? project.i18n.az`.
  - Pencere: `const win = getCardWindow(index,total); const opacity=useTransform(progress,win,[0,1,1,0]); y:[24,0,0,-18]; scale:[0.94,1,1,0.96]; translateZ: useTransform(...) [-60,0,0,30]`
  - Yapı (planet'ten küçük, gezegen kahraman):
    ```
    <motion.article
      style={{opacity, y, scale, rotateZ:"-3.5deg", transformPerspective:900, translateZ}}
      className="absolute w-[310px] md:w-[350px] lg:w-[360px] rounded-[14px] bg-white/[0.06] backdrop-blur-[14px] border border-white/10 overflow-hidden will-change-transform"
    >
      <div className="relative h-[176px] overflow-hidden bg-[#0a1212]">
        {/* görsel yoksa gradient placeholder */}
        <img src={project.image} alt={title} onError={e=>e.currentTarget.style.display='none'} className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-700" />
        <span className="absolute top-3 left-3 text-[11px] tracking-[0.08em] px-2.5 py-1 rounded-full bg-white text-[#001011] font-medium">{category}</span>
      </div>
      <div className="p-[18px]">
        <h3 className="font-['HelveticaNeue_Medium'] text-[17px] leading-tight text-white">{title}</h3>
        <p className="mt-1.5 text-[13px] leading-relaxed text-white/65 line-clamp-2">{description}</p>
        <div className="mt-3.5 flex gap-1.5 flex-wrap">
          {highlights.map(h => <span key={h.label} className="text-[11px] px-2.5 py-1 rounded-full bg-white/[0.08] border border-white/10 text-white/80">{h.label}: {h.value}</span>)}
        </div>
        <div className="mt-2.5 flex gap-1.5 flex-wrap">{tech.map(t=> <span key={t} className="text-[11px] px-2 py-1 rounded bg-white/[0.05] text-white/60 border border-white/[0.06]">{t}</span>)}</div>
        <Link href={project.href} className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-white border-b border-white/25 pb-0.5 hover:border-white transition">Projeyi İncele <span aria-hidden>→</span></Link>
      </div>
    </motion.article>
    ```
  - Desktop orbit pozisyonları (perspective ile derinlik): Kart1 `top:16% left:7% rotate:-4.5deg translateZ: -18px`, Kart2 `top:39% right:5% rotate:3deg translateZ: 22px` (öne), Kart3 `bottom:12% left:12% rotate:-2deg`; N>3 için `getOrbitPosition(i,N)` polar formülle dağıtım.
  - `prefers-reduced-motion` → `rotateZ:0, y:0, translateZ:0`.
- **W4.2** `OrbitNavigation.jsx` — sol altta `01 / N` (N dinamik) + dikey `scaleY: smoothProgress` bar `w-[2px] h-[84px] bg-white/10`, iç dolgu `bg-white`, sağ altta "Sürüşdür və kəşf et" (AZ) mikro metin.
- **W4.3** `app/projects/[slug]/page.js` stub — `projectsData`'dan `slug` bul, yoksa `notFound()`, başlık+açıklama+görsel+CTA, koyu `#050708` fon, geri link `/` (Q3 gelecek detay sayfa iskeleti).
- **Validasyon:** Her kart `win`'de opacity 1, dışında 0; hover görsel 1.03 scale; CTA `next/link` ile `/projects/{slug}`'a gider; mobilde kartlar stack'te statik.

### Phase 5 — Entegrasyon ve Parla (0.5 gün) — Rev.1 koyu süreklilik
- **W5.1** `src/app/page.js:312` altına `<PlanetProjectsSection />` ekle (Hero `</main>` sonrası); sonrası `Contact` ve `Footer` koyu `#050708` içinde kalacak — beyaz bölüme ani geçiş yok (Q8). Bölüm sonu `border-t border-white/[0.05]` tonal geçiş.
- **W5.2** `globals.css` sonuna: `.planet-portfolio-track`, `.planet-canvas-wrap`, `.orbit-ring-dashed`, `.orbit-star` + `twinkle` (12 yıldız, opacity 0.35, minimal), `prefers-reduced-motion` media query; `rounded:12px` sadece kart/container'da (Q8).
- **W5.3** Performance pass: sadece görünür kartlar `motion` (inView check), planet `frameloop` görünmezken pause; mobilde `dpr [1,1.4]`, `shadowMap false`, `anisotropy 2`; `will-change` sadece aktif kartta.
- **Validasyon:** hero→planet→Contact→footer tek koyu akış, zıplama yok, floating navbar `z-[100]` ile üstte.

### Phase 6 — QA ve Build (0.5 gün) — Rev.1 dinamik N testi
- **W6.1** `npm run build` + `npm run lint` (sıfır hata).
- **W6.2** Breakpoint matriksi: 375 / 768 / 1024 / 1440 — planet boyutu (280→560→640), orbit tek halka soluk, kart stack vs orbit.
- **W6.3** Dinamik N testi: `projectsData`'ya geçici 3 eleman daha ekle (toplam 6) → track yüksekliği ~710vh, 6 pencere sorunsuz, build ok.
- **W6.4** Erişilebilirlik: tab ile CTA, `alt`, `aria-label="Planet portfolio"`, `prefers-reduced-motion` 60% azaltma doğrulaması.

---

## 8) Validation Plan — Doğrulama (Rev.1)

| İş Paketi | Komut / Kontrol | Beklenen Kanıt |
|-----------|-----------------|----------------|
| W0 | `ls nextjs-fullstack/public/projects && cat src/components/portfolio/projectsData.js` | 3 placeholder PNG + i18n AZ 3 obje, `slug` + `href:"/projects/{slug}"` |
| W1 | `npm run build` | CSS parse hatası yok, `globals.css` token'lar ok |
| W2 | `npm run dev` → `http://localhost:3000` → Network `scene.gltf 200, scene.bin 200` + Canvas WebGL log yok | Gezegen render, bulut `*1.18`, float sadece desktop |
| W2 | `prefers-reduced-motion: reduce` emüle (DevTools Rendering) | Dönüş %70 azalır (360°→~108°), float kapalı |
| W3 | Scroll 0%→50%→100%, `smoothProgress.get()` | 0.00→0.50→1.00 monoton, `rotation.y` 0→6.28 rad (tam tur), 0.6s sönüm hissedilir |
| W3 | N=3 track `~395vh`, N=6 ekle `~710vh` | Dinamik yükseklik doğru, sticky düzgün |
| W4 | `progress 0.10` Kart1, `0.45` Kart2, `0.85` Kart3 tek başına `opacity 1`; N=6'da 6 pencere sırayla | `getCardWindow` dinamik geçer |
| W4 | `/projects/carrent` gez | Stub detail sayfa 200, koyu fon, geri link |
| W4 | Mobil 390px: planet `~280px` küçülmüş kalır, orbit tek ince dashed, kartlar stack | Görsel — planet kahraman, kartlar küçük |
| W5 | hero→planet→Contact→footer koyu `#050708` süreklilik | Ani beyaz yok, `border-t` tonal geçiş |
| W6 | `npm run build` | `✓ Compiled successfully` |
| W6 | `npx eslint src/components/portfolio --ext .jsx` | 0 error |

**En yüksek riskli doğrulama:** W2 — `scene.gltf` iki mesh traverse + 360° lerp. Başarısız olursa tüm bölüm görünmez.

---

## 9) Risks / Rollback (Rev.1)

| Risk | Olasılık | Etki | Önlem / Geri Alma |
|------|----------|------|-------------------|
| `scene.bin` 1.6 MB → mobilde yavaş | Orta | Yüksek | `useGLTF.preload` + spinner, mobil `dpr 1.4`, float kapalı. Geri alma: planet fallback `Planet_baseColor.png` statik. |
| `frameloop="always"` pil tüketimi | Orta | Orta | `isInView` early return + sadece aktif kart `will-change`; mobilde `frameloop` throttling. |
| Kartlar gezegeni gölgeliyor (dominant) | Düşük | Yüksek | Kart `w-[310-360px]` gezegen 640px'ten küçük (Q ana şart); `translateZ` derinlik. Geri alma: kart scale 0.92. |
| Dinamik N formülü kenar pencere clamp hatası | Düşük | Orta | `getCardWindow` `Math.max(0)/Math.min(1)` clamp + 0.11 overlap; N=1..8 test edilecek. |
| `useScroll` SSR `window` | Düşük | Yüksek | `dynamic(ssr:false)` + `"use client"` her portfolio dosyası. |
| `/projects/[slug]` 404 | Düşük | Orta | Stub `notFound()` + `generateStaticParams` slug listesi. |
| `projectsData` placeholder görsel 404 | Orta | Düşük | `<img onError>` → `display:none` + arkadaki gradient görünür; `public/projects/.gitkeep` garantisi. |

**Rollback planı:** `page.js`'ten `<PlanetProjectsSection />` tek satır sil → bölüm devre dışı, diğer kodlar ölü kod, build bozulmaz. Stub `/projects/[slug]` kalabilir.

---

## 10) Open Questions — Rev.1 Yanıtlarına Göre Kapatıldı

> Rev.0'daki 8 soru **Rev.1'de yanıtlandı** — aşağıda kararlar kilitlendi. Yeni açık soru yok; uygulama bu kararlara göre ilerleyecek.

| # | Soru | Rev.1 Kararı |
|---|------|--------------|
| Q1 | Kart sayısı | **3 ile başla, N dinamik** — `getCardWindow(i,N)` + dinamik `calc(100vh*1.05*N+80vh)` track. 4-6 eklenince kod değişmeden ölçeklenir. |
| Q2 | Görseller | **Placeholder sistemi** — `public/projects/carrent.png` vb. placeholder + `onError` gradient; Unsplash yok. Sonra sadece PNG replace. |
| Q3 | CTA hedefi | **`/projects/[slug]` dahili** — `carrent/jobit/tripguide` slug stub detail sayfası. |
| Q4 | Dil | **AZ ana**, `i18n:{az,en,tr}` hazır; `locale="az"` varsayılan. |
| Q5 | Dönüş | **Tam 360° (2π)** + **0.6s spring easing** (`stiffness:55,damping:18,mass:0.9` + lerp 0.045) — cinematic premium. |
| Q6 | Mobil | **Planet küçülmüş kalır**, orbit + float + ağır efektler kapalı, kartlar stack. |
| Q7 | Orbit | **Minimal** — tek ince dashed elips `white/[0.07]` + 12 yıldız `opacity 0.35` — odak planet+kart. |
| Q8 | Sonraki bölüm | **Selected Work tekrar yok** → **Contact → Footer**, fon `#050708` süreklilik, `rounded 12px` sadece kart/container. |

**Kalan tek opsiyonel soru (uygulamayı bloklamaz):** Contact bölümü bu planın parçası mı, yoksa ayrı bir sonraki plan mı olsun? Varsayılan: bu planda sadece `PlanetPortfolio` + `/projects/[slug]` stub; Contact ayrı.

---

## 11) Taste (Anti-Slop) Uyum Notları — Bu Planın Bilinçli Kaçındıkları

- Mor/indigo vurgu yok — palet `#001011` + `#050708` + beyaz/siyah, sıcak bakır ışık sadece planet üzerinde.
- `bg-clip-text` gradient başlık yok — başlık düz beyaz HelveticaNeue.
- Her karta glow yok — sadece `border-white/10` + ince `backdrop-blur` (Q7 minimal).
- `rounded-2xl` her yerde yok — kart `14px`, CTA `9999px`, planet `50%`; `12px` sadece kart/container (Q8).
- `hover:scale-105` yok — görselde `scale-[1.03]` 700ms, kartın kendisinde scale yok (kart < gezegen).
- Emoji ikon yok — ok `→` tipografik.
- Bento grid yok — orbit asimetrik yerleşim (dinamik N polar).
- `fade-up` her şeyde yok — sadece kartlarda **yumşaq** `y 24→0 / -18` + `opacity`, `translateZ` derinlik; abartılı değil.
- `prefers-reduced-motion` destekli — Rev.1 zorunlu.

---

## 12) Sonraki Adım — Onay Sonrası İlk Komutlar (Rev.1)

Onay verirseniz sırasıyla:
1. `mkdir -p nextjs-fullstack/src/components/portfolio nextjs-fullstack/public/projects nextjs-fullstack/src/app/projects/[slug]`
2. `projectsData.js` (i18n AZ + slug) + `PlanetCanvas.jsx` (360° lerp) + `ProjectCard.jsx` (translateZ/perspective) + `OrbitNavigation.jsx` + `OrbitRingDecor.jsx` + `PlanetProjectsSection.jsx` (dinamik N) + `app/projects/[slug]/page.js` stub
3. `page.js` Hero altına `<PlanetProjectsSection />` + `globals.css` minimal stiller
4. `npm run build` + dinamik N=6 test + mobil breakpoint kontrolü

**Rev.1 onayınızı bekliyorum — onay gelirse doğrudan uygulamaya geçilecek.**

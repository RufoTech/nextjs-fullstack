# Earth 3D Model Component & Assets

Bu qovluqda `project_3D_developer_portfolio` layihəsindən çıxarılmış **Earth 3D modeli** və ona aid bütün React/Three.js kodları yerləşir.

---

## 📁 Qovluq Strukturu

```
assets/3d_model/
├── planet/                     # 3D Model faylları (GLTF, BIN, Textures)
│   ├── scene.gltf
│   ├── scene.bin
│   ├── license.txt
│   └── textures/
│       ├── Clouds_baseColor.png
│       └── Planet_baseColor.png
├── EarthCanvas.jsx             # Three.js / React Three Fiber Canvas & Earth komponenti
├── Loader.jsx                  # Yüklənmə faizini göstərən CanvasLoader komponenti
├── canvasLoader.css            # Loader animasiyası üçün CSS stilləri
├── EarthSection.jsx            # Responsive wrapper konteyner nümunəsi
└── README.md
```

---

## 📦 Tələb Olunan Paketlər (Dependencies)

Layihənizdə (məsələn: `npm install` və ya `yarn add` və ya `pnpm add`):

```bash
npm install three @react-three/fiber @react-three/drei
```

Əgər animasiyalar üçün Framer Motion istifadə etmək istəyirsinizsə:
```bash
npm install framer-motion
```

---

## 🚀 İstifadə Qaydası

### 1. 3D Model faylının yerləşdirilməsi (Public folder)
GLTF modelinin yüklənməsi üçün `planet/` qovluğunu layihənizin `public/` qovluğuna qoyun:
- Next.js: `public/planet/scene.gltf`
- Vite / React: `public/planet/scene.gltf`

### 2. Komponentin çağırılması

```jsx
import React from "react";
import EarthCanvas from "./assets/3d_model/EarthCanvas";

export default function App() {
  return (
    <div className="w-full h-[550px]">
      <EarthCanvas />
    </div>
  );
}
```

> **Qeyd (Next.js üçün):** Əgər Next.js App Router istifadə edirsinizsə, komponentin ən yuxarısında `"use client";` direktivi olmalıdır və ya dinamik import ilə `ssr: false` olaraq yüklənməlidir.

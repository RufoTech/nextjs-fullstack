import { notFound } from "next/navigation";
import Link from "next/link";
import { getProjectBySlug, projectsData } from "@/components/portfolio/projectsData";

export async function generateStaticParams() {
  return projectsData.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return { title: "Layihə tapılmadı" };
  const d = project.i18n.az;
  return {
    title: `${d.title} — Portfolio`,
    description: d.description,
  };
}

export default async function ProjectDetailPage({ params }) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const data = project.i18n.az;

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#050708",
        color: "#fff",
        padding: "48px 24px",
        fontFamily: "HelveticaNeue Regular, sans-serif",
      }}
    >
      <div style={{ maxWidth: 880, margin: "0 auto" }}>
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            fontSize: 13,
            color: "rgba(255,255,255,0.7)",
            borderBottom: "1px solid rgba(255,255,255,0.2)",
            paddingBottom: 4,
            marginBottom: 32,
          }}
        >
          ← Ana səhifəyə qayıt
        </Link>

        <span
          style={{
            display: "inline-block",
            fontSize: 11,
            letterSpacing: "0.08em",
            padding: "6px 12px",
            borderRadius: 999,
            background: "#fff",
            color: "#001011",
            fontWeight: 600,
            marginBottom: 16,
          }}
        >
          {data.category}
        </span>

        <h1
          style={{
            fontFamily: "HelveticaNeue Medium, sans-serif",
            fontSize: "clamp(28px, 4vw, 42px)",
            lineHeight: 1.15,
            marginBottom: 16,
          }}
        >
          {data.title}
        </h1>

        <p style={{ color: "rgba(255,255,255,0.65)", lineHeight: 1.6, maxWidth: 640 }}>
          {data.description}
        </p>

        <div
          style={{
            marginTop: 24,
            height: 320,
            borderRadius: 14,
            overflow: "hidden",
            background: "#0a1212",
            border: "1px solid rgba(255,255,255,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={project.image}
            alt={data.title}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background:
                "radial-gradient(ellipse at 30% 20%, rgba(255,180,120,0.12), transparent 55%), linear-gradient(180deg, #0f1a1a, #050708)",
              color: "rgba(255,255,255,0.35)",
              fontSize: 12,
              letterSpacing: "0.08em",
              pointerEvents: "none",
            }}
          >
            {project.slug} — preview
          </div>
        </div>

        {project.highlights && (
          <div style={{ marginTop: 24, display: "flex", gap: 8, flexWrap: "wrap" }}>
            {project.highlights.map((h) => (
              <span
                key={h.label}
                style={{
                  fontSize: 11,
                  padding: "8px 14px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  color: "rgba(255,255,255,0.85)",
                }}
              >
                <strong style={{ color: "#fff", fontWeight: 600 }}>{h.label}:</strong> {h.value}
              </span>
            ))}
          </div>
        )}

        {project.tech && (
          <div style={{ marginTop: 16, display: "flex", gap: 8, flexWrap: "wrap" }}>
            {project.tech.map((t) => (
              <span
                key={t}
                style={{
                  fontSize: 11,
                  padding: "6px 10px",
                  borderRadius: 6,
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  color: "rgba(255,255,255,0.6)",
                }}
              >
                {t}
              </span>
            ))}
          </div>
        )}

        <div
          style={{
            marginTop: 32,
            padding: 20,
            borderRadius: 12,
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.06)",
            color: "rgba(255,255,255,0.5)",
            fontSize: 13,
            lineHeight: 1.6,
          }}
        >
          Bu səhifə placeholder-dır. Gələcəkdə buraya case study, proses, nəticələr və canlı demo linkləri əlavə olunacaq.
        </div>
      </div>
    </main>
  );
}

import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig
} from "remotion";

const brandGreen = "#2d6a4f";
const brandGold = "#dda15e";
const darkBg = "#0a161f";
const lightText = "#edece8";

interface SceneProps {
  children: React.ReactNode;
}

const Scene: React.FC<SceneProps> = ({ children }) => (
  <AbsoluteFill
    style={{
      background: darkBg,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "column"
    }}
  >
    {children}
  </AbsoluteFill>
);

export const SyndicatShowcaseVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Scene 1: Logo (0-60 frames)
  const scene1Progress = Math.min(1, Math.max(0, frame / 60));
  const logoScale = spring({
    fps,
    frame,
    config: { damping: 10, stiffness: 100 }
  });

  // Scene 2: Features (60-180 frames)
  const scene2Progress = Math.min(1, Math.max(0, (frame - 60) / 120));

  // Scene 3: CTA (180-300 frames)
  const scene3Progress = Math.min(1, Math.max(0, (frame - 180) / 120));

  if (frame < 60) {
    return (
      <Scene>
        <div
          style={{
            transform: `scale(${logoScale})`,
            textAlign: "center"
          }}
        >
          <svg
            width="200"
            height="200"
            viewBox="0 0 40 40"
            fill="none"
            style={{ marginBottom: "2rem" }}
          >
            <rect width="40" height="40" rx="10" fill={brandGreen} />
            <path
              d="M10 20C10 14.4772 14.4772 10 20 10C25.5228 10 30 14.4772 30 20C30 25.5228 25.5228 30 20 30"
              stroke="white"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="20" cy="20" r="4" fill="white" />
          </svg>
          <h1
            style={{
              color: lightText,
              fontSize: "4rem",
              fontWeight: 700,
              margin: 0,
              opacity: scene1Progress
            }}
          >
            Gestion Syndicat
          </h1>
          <p
            style={{
              color: brandGold,
              fontSize: "2rem",
              marginTop: "1rem",
              opacity: scene1Progress
            }}
          >
            Votre plateforme syndicale
          </p>
        </div>
      </Scene>
    );
  }

  if (frame < 180) {
    const features = [
      { icon: "⚖️", label: "Plaintes", delay: 0 },
      { icon: "🤝", label: "Négociations", delay: 20 },
      { icon: "💰", label: "Cotisations", delay: 40 },
      { icon: "🏛️", label: "Assemblées", delay: 60 }
    ];

    return (
      <Scene>
        <h2
          style={{
            color: lightText,
            fontSize: "3rem",
            marginBottom: "4rem",
            opacity: Math.min(1, scene2Progress * 2)
          }}
        >
          Tout en un seul endroit
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "3rem"
          }}
        >
          {features.map((feature, index) => {
            const itemProgress = Math.min(
              1,
              Math.max(0, (frame - 60 - feature.delay) / 40)
            );
            const itemSpring = spring({
              fps,
              frame: frame - 60 - feature.delay,
              config: { damping: 10, stiffness: 100 }
            });

            return (
              <div
                key={feature.label}
                style={{
                  textAlign: "center",
                  transform: `scale(${itemSpring}) translateY(${(1 - itemSpring) * 50}px)`,
                  opacity: itemProgress
                }}
              >
                <div
                  style={{
                    fontSize: "5rem",
                    marginBottom: "1rem"
                  }}
                >
                  {feature.icon}
                </div>
                <div
                  style={{
                    color: lightText,
                    fontSize: "1.5rem",
                    fontWeight: 600
                  }}
                >
                  {feature.label}
                </div>
              </div>
            );
          })}
        </div>
      </Scene>
    );
  }

  return (
    <Scene>
      <div
        style={{
          textAlign: "center",
          opacity: scene3Progress
        }}
      >
        <h2
          style={{
            color: lightText,
            fontSize: "4rem",
            marginBottom: "2rem"
          }}
        >
          Rejoignez-nous
        </h2>
        <p
          style={{
            color: brandGold,
            fontSize: "2rem",
            marginBottom: "3rem"
          }}
        >
          La solidarité commence ici
        </p>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "1rem",
            padding: "1.5rem 3rem",
            background: brandGreen,
            borderRadius: "1rem",
            fontSize: "1.5rem",
            color: "white",
            fontWeight: 600
          }}
        >
          <span>🚀</span>
          Commencer maintenant
        </div>
      </div>
    </Scene>
  );
};

import Globe from "globe.gl";
import * as THREE from "three";

// === Tooltip ===
const tooltip = document.getElementById("tooltip");
document.addEventListener("mousemove", (e) => {
  tooltip.style.top = `${e.clientY + 10}px`;
  tooltip.style.left = `${e.clientX + 10}px`;
});

// === Star Background ===
const starsContainer = document.getElementById("stars");
for (let i = 0; i < 150; i++) {
  const star = document.createElement("div");
  const size = Math.random() * 2;
  Object.assign(star.style, {
    width: `${size}px`,
    height: `${size}px`,
    top: `${Math.random() * 100}%`,
    left: `${Math.random() * 100}%`,
    animationDelay: `${Math.random() * 5}s`,
  });
  star.classList.add("star");
  starsContainer.appendChild(star);
}

// === Data ===
const origin = { lat: 22.3039, lng: 70.8022, name: "India (Gujarat)", flag: "🇮🇳" };
const destinations = [
  { lat: 38.9072, lng: -77.0369, name: "USA", flag: "🇺🇸" },
  { lat: -15.7801, lng: -47.9292, name: "Brazil", flag: "🇧🇷" },
  { lat: -1.2921, lng: 36.8219, name: "Kenya", flag: "🇰🇪" },
  { lat: -33.8688, lng: 151.2093, name: "Australia", flag: "🇦🇺" },
  { lat: -41.2865, lng: 174.7762, name: "New Zealand", flag: "🇳🇿" },
  { lat: 25.2048, lng: 55.2708, name: "UAE", flag: "🇦🇪" },
  { lat: 52.3702, lng: 4.8952, name: "Netherlands", flag: "🇳🇱" },
  { lat: 39.9042, lng: 116.4074, name: "China", flag: "🇨🇳" },
  { lat: 1.3521, lng: 103.8198, name: "Singapore", flag: "🇸🇬" },
  { lat: 51.5074, lng: -0.1278, name: "United Kingdom", flag: "🇬🇧" },
  { lat: 24.7136, lng: 46.6753, name: "Saudi Arabia", flag: "🇸🇦" },
  { lat: 52.52, lng: 13.405, name: "Germany", flag: "🇩🇪" },
  { lat: 41.9028, lng: 12.4964, name: "Italy", flag: "🇮🇹" },
  { lat: 35.6762, lng: 139.6503, name: "Japan", flag: "🇯🇵" },
  { lat: 48.8566, lng: 2.3522, name: "France", flag: "🇫🇷" },
  { lat: 55.7558, lng: 37.6173, name: "Russia", flag: "🇷🇺" },
  { lat: -26.2041, lng: 28.0473, name: "South Africa", flag: "🇿🇦" },
  { lat: 19.4326, lng: -99.1332, name: "Mexico", flag: "🇲🇽" },
  { lat: 13.7563, lng: 100.5018, name: "Thailand", flag: "🇹🇭" },
  { lat: 37.5665, lng: 126.978, name: "South Korea", flag: "🇰🇷" },
  { lat: 59.3293, lng: 18.0686, name: "Sweden", flag: "🇸🇪" },
  { lat: 60.1699, lng: 24.9384, name: "Finland", flag: "🇫🇮" },
  { lat: -34.6037, lng: -58.3816, name: "Argentina", flag: "🇦🇷" },
];

// === Globe ===
const globe = Globe()(document.getElementById("globeViz"))
  .globeImageUrl("https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg")
  .bumpImageUrl("https://unpkg.com/three-globe/example/img/earth-topology.png")
  .showAtmosphere(true)
  .atmosphereColor("#63cce5")
  .atmosphereAltitude(0.40)
  .backgroundColor("rgba(0,0,0,0)")
  // Removed bar markers here
  .pointsData([]) // we’ll add glowing dots manually
  // === Arcs ===
  .arcsData(
    destinations.map((dest) => ({
      startLat: origin.lat,
      startLng: origin.lng,
      endLat: dest.lat,
      endLng: dest.lng,
      arcHeight: Math.random() * 0.155 + 0.155,
    }))
  )
  .arcColor(() => {
    const neon = [
      ["#00fff7", "#ff6ec7"],
      ["#00d4ff", "#ff9af5"],
      ["#7afcff", "#ff00d4"],
      ["#00ffc3", "#ff73fa"],
    ];
    return neon[Math.floor(Math.random() * neon.length)];
  })
  .arcStroke(0.6)
  .arcDashLength(0.5)
  .arcDashGap(1.5)
  .arcDashInitialGap(() => Math.random() * 2)
  .arcDashAnimateTime(4200)
  .arcCurveResolution(40)
  .onArcHover(() => {})

  .onGlobeReady(() => {
    document.getElementById("globeViz").style.opacity = "4";
    starsContainer.style.opacity = "1";

    // === CLOUD LAYER ===
    const cloudTexture = new THREE.TextureLoader().load(
      "https://unpkg.com/three-globe/example/img/earth-clouds.png"
    );
    const cloudMaterial = new THREE.MeshPhongMaterial({
      map: cloudTexture,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const cloudGeometry = new THREE.SphereGeometry(
      globe.getGlobeRadius() * 1.015,
      75,
      75
    );
    const cloudMesh = new THREE.Mesh(cloudGeometry, cloudMaterial);
    cloudMesh.renderOrder = 2;
    globe.scene().add(cloudMesh);

    (function animateClouds() {
      cloudMesh.rotation.y += 0.00025;
      requestAnimationFrame(animateClouds);
    })();

    // === GLOWING DOTS ===
    const spriteTexture = new THREE.TextureLoader().load(
      "https://threejs.org/examples/textures/sprites/glow.png"
    );
    const dotMaterial = new THREE.SpriteMaterial({
      map: spriteTexture,
      color: 0x00eaff,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });

    const clock = new THREE.Clock();
    const dots = destinations.map((loc) => {
      const sprite = new THREE.Sprite(dotMaterial.clone());
      const lat = (loc.lat * Math.PI) / 180;
      const lon = (loc.lng * Math.PI) / 180;
      const r = globe.getGlobeRadius() * 1.01;
      sprite.position.set(
        Math.cos(lat) * Math.sin(lon) * r,
        Math.sin(lat) * r,
        Math.cos(lat) * Math.cos(lon) * r
      );
      sprite.scale.set(0.08, 0.08, 0.08);
      globe.scene().add(sprite);
      return sprite;
    });

    // Animate glowing pulse
    (function animateDots() {
      const t = clock.getElapsedTime();
      dots.forEach((dot) => {
        const s = 0.08 + Math.sin(t * 3) * 0.01;
        dot.scale.set(s, s, s);
        dot.material.opacity = 0.7 + Math.sin(t * 2) * 0.2;
      });
      requestAnimationFrame(animateDots);
    })();

    // === INDIA GLOW ===
    const glowGeometry = new THREE.SphereGeometry(globe.getGlobeRadius() * 0.02, 12, 12);
    const glowMaterial = new THREE.ShaderMaterial({
      uniforms: {
        color1: { value: new THREE.Color("#ff2e93") },
        color2: { value: new THREE.Color("#00eaff") },
        time: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 color1;
        uniform vec3 color2;
        uniform float time;
        varying vec3 vNormal;
        void main() {
          float pulse = sin(time * 2.0) * 0.5 + 0.5;
          vec3 glow = mix(color1, color2, pulse);
          float intensity = pow(1.0 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.0);
          gl_FragColor = vec4(glow * intensity, 0.7);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
    });

    const glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
    const latRad = origin.lat * Math.PI / 180;
    const lngRad = origin.lng * Math.PI / 180;
    const radius = globe.getGlobeRadius() * 1.01;

    glowMesh.position.set(
      Math.cos(latRad) * Math.sin(lngRad) * radius,
      Math.sin(latRad) * radius,
      Math.cos(latRad) * Math.cos(lngRad) * radius
    );
    globe.scene().add(glowMesh);

    (function animateGlow() {
      glowMaterial.uniforms.time.value = clock.getElapsedTime();
      requestAnimationFrame(animateGlow);
    })();

    // === CAMERA FIXED ON GUJARAT ===
    globe.pointOfView({ lat: origin.lat, lng: origin.lng, altitude: 2.3 }, 0);
  });

// === Lighting ===
const ambient = new THREE.AmbientLight(0xffffff, 1.1);
const dirLight = new THREE.DirectionalLight(0xaaddff, 1.2);
dirLight.position.set(2, 1, 2);
globe.scene().add(ambient);
globe.scene().add(dirLight);

// === Auto Rotate ===
globe.controls().autoRotate = true;
globe.controls().autoRotateSpeed = 0.55;

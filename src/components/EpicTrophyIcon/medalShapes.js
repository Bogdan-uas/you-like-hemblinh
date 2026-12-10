const r1 = (n) => Math.round(n * 10) / 10;

const polygon = (points) => `M${points.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L")}Z`;

const polar = (radius, degrees) => [50 + radius * Math.cos((degrees * Math.PI) / 180), 50 + radius * Math.sin((degrees * Math.PI) / 180)];

const scallop = (count, radius) => {
    const points = Array.from({ length: count }, (_, i) => polar(radius, -90 + (i * 360) / count));
    const bump = r1(radius * Math.sin(Math.PI / count) + 0.4);
    return `M${points[0].map(r1).join(" ")}${points.map((_, i) => `A${bump} ${bump} 0 0 1 ${points[(i + 1) % count].map(r1).join(" ")}`).join("")}Z`;
};

const compassStar = polygon(Array.from({ length: 16 }, (_, i) => polar(i % 2 ? 35 : i % 4 ? 43 : 48, -90 + i * 22.5)));

export const MEDAL_SHAPES = {
    circle: { d: "M2 50A48 48 0 1 0 98 50A48 48 0 1 0 2 50Z", center: [50, 50], emblem: [50, 50, 54, 54] },
    shield: { d: "M50 2L92 14V48C92 74 72 90 50 98C28 90 8 74 8 48V14Z", center: [50, 46], emblem: [50, 46, 52, 52] },
    triangle: { d: "M50 2L95 90Q97 96 91 96H9Q3 96 5 90Z", center: [50, 64], emblem: [50, 64, 42, 40] },
    hexagon: { d: "M50 2L92 26V74L50 98L8 74V26Z", center: [50, 50], emblem: [50, 50, 54, 56] },
    diamond: { d: "M50 2L96 50L50 98L4 50Z", center: [50, 50], emblem: [50, 50, 44, 46] },
    octagon: { d: "M31 2H69L98 31V69L69 98H31L2 69V31Z", center: [50, 50], emblem: [50, 50, 58, 58] },
    petal: { d: "M50 2C74 24 96 42 96 64C96 86 76 98 50 98C24 98 4 86 4 64C4 42 26 24 50 2Z", center: [50, 62], emblem: [50, 64, 52, 46] },
    crest: { d: "M50 2L64 12L80 6L84 28L94 24L90 60C88 82 70 94 50 98C30 94 12 82 10 60L6 24L16 28L20 6L36 12Z", center: [50, 54], emblem: [50, 56, 52, 48] },
    capsule: { d: "M30 2H70Q88 2 88 20V80Q88 98 70 98H30Q12 98 12 80V20Q12 2 30 2Z", center: [50, 50], emblem: [50, 50, 46, 70] },
    chevron: { d: "M8 4H92V58L50 98L8 58Z", center: [50, 46], emblem: [50, 44, 54, 50] },
    oval: { d: "M50 2C74 2 90 24 90 50C90 76 74 98 50 98C26 98 10 76 10 50C10 24 26 2 50 2Z", center: [50, 50], emblem: [50, 50, 48, 64] },
    compass: { d: compassStar, center: [50, 50], emblem: [50, 50, 40, 40] },
    scallop: { d: scallop(12, 39), center: [50, 50], emblem: [50, 50, 50, 50] },
};

const wood = (ctx, from, to, thick) => {
    const fill = ctx.createLinearGradient(-thick / 2, 0, thick / 2, 0);
    fill.addColorStop(0, "#d8a05f");
    fill.addColorStop(0.5, "#c0854a");
    fill.addColorStop(1, "#95602f");
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(-thick / 2, to, thick, from - to, thick / 2);
    ctx.fill();
};

const shovel = (ctx) => {
    wood(ctx, -34, -108, 6);
    ctx.strokeStyle = "#c93f45";
    ctx.lineWidth = 5;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-7, -106);
    ctx.lineTo(-10, -121);
    ctx.lineTo(10, -121);
    ctx.lineTo(7, -106);
    ctx.closePath();
    ctx.stroke();
    const fill = ctx.createLinearGradient(-25, 0, 25, 0);
    fill.addColorStop(0, "#f07278");
    fill.addColorStop(0.5, "#e2525a");
    fill.addColorStop(1, "#bd3841");
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(-23, -44);
    ctx.quadraticCurveTo(0, -52, 23, -44);
    ctx.quadraticCurveTo(28, -24, 26, -5);
    ctx.lineTo(-26, -5);
    ctx.quadraticCurveTo(-28, -24, -23, -44);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.38)";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    [-13, 0, 13].forEach((x) => {
        ctx.moveTo(x, -38);
        ctx.lineTo(x * 1.12, -13);
    });
    ctx.stroke();
    ctx.fillStyle = "#c3cad6";
    ctx.beginPath();
    ctx.roundRect(-27, -7, 54, 7, 3);
    ctx.fill();
};

const rake = (ctx) => {
    wood(ctx, -30, -124, 6);
    ctx.strokeStyle = "#3f8a55";
    ctx.lineCap = "round";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = -4; i <= 4; i += 1) {
        ctx.moveTo(i * 1.2, -40);
        ctx.quadraticCurveTo(i * 6, -22, i * 7, -5);
        ctx.lineTo(i * 7, 0);
    }
    ctx.stroke();
    ctx.lineWidth = 3.4;
    ctx.strokeStyle = "#56a86d";
    ctx.beginPath();
    ctx.moveTo(-20, -20);
    ctx.quadraticCurveTo(0, -27, 20, -20);
    ctx.stroke();
    ctx.fillStyle = "#2f6f43";
    ctx.beginPath();
    ctx.roundRect(-6, -48, 12, 15, 4);
    ctx.fill();
};

const broom = (ctx) => {
    wood(ctx, -40, -124, 6);
    const fill = ctx.createLinearGradient(-22, 0, 22, 0);
    fill.addColorStop(0, "#f2cf7c");
    fill.addColorStop(1, "#d39c3f");
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(-10, -44);
    ctx.quadraticCurveTo(-17, -26, -23, 0);
    ctx.lineTo(23, 0);
    ctx.quadraticCurveTo(17, -26, 10, -44);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(140, 90, 26, 0.5)";
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    [-14, -7, 0, 7, 14].forEach((x) => {
        ctx.moveTo(x * 0.55, -34);
        ctx.lineTo(x, -4);
    });
    ctx.stroke();
    ctx.fillStyle = "#6d6fe0";
    ctx.beginPath();
    ctx.roundRect(-12, -49, 24, 10, 4);
    ctx.fill();
};

const TOOLS = { shovel, rake, broom };

export const TOOL_LONG = 120;

export const drawTool = (ctx, kind, x, y, angle, size) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(size, size);
    TOOLS[kind](ctx);
    ctx.restore();
};


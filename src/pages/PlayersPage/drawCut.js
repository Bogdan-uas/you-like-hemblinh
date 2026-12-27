export const drawCut = (canvas, source, [x, y, across, down]) => {
    const { width, height } = canvas;
    const pen = canvas.getContext("2d");
    pen.fillStyle = "#ffffff";
    pen.fillRect(0, 0, width, height);
    pen.imageSmoothingQuality = "high";
    pen.drawImage(source, x, y, across, down, 0, 0, width, height);
};

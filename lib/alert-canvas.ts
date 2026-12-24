export interface AlertCanvasOptions {
  city: string;
  dateLabel: string;
  forecastText: string;
  forecastUnit: string;
  observedTimestamp: string;
  dataSource: string;
  maeText: string;
  guidance: string;
  format: "square" | "portrait";
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2
): number {
  const words = text.split(/\s+/);
  let line = "";
  let lines: string[] = [];
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else {
      line = test;
    }
  }
  if (line && lines.length < maxLines) lines.push(line);
  lines.forEach((entry, index) => {
    ctx.fillText(entry, x, y + index * lineHeight);
  });
  return lines.length;
}

function drawPill(
  ctx: CanvasRenderingContext2D,
  text: string,
  rightX: number,
  y: number,
  height: number,
  bg: string,
  color: string
) {
  ctx.font = "600 22px Inter, 'Segoe UI', sans-serif";
  const textWidth = ctx.measureText(text).width;
  const width = textWidth + 52;
  const x = rightX - width;
  roundRect(ctx, x, y, width, height, height / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + width / 2, y + height / 2 + 1);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

export function exportAlertCardPng(options: AlertCanvasOptions) {
  const {
    city,
    dateLabel,
    forecastText,
    forecastUnit,
    observedTimestamp,
    dataSource,
    maeText,
    guidance,
    format,
  } = options;

  const isPortrait = format === "portrait";
  const W = 1080;
  const H = isPortrait ? 1920 : 1080;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Atmospheric smog backdrop
  const grad = ctx.createLinearGradient(0, 0, W * 0.3, H);
  grad.addColorStop(0, "#9b7659");
  grad.addColorStop(0.42, "#6e503b");
  grad.addColorStop(1, "#2a1c14");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(
    W * 0.8,
    H * 0.18,
    20,
    W * 0.8,
    H * 0.18,
    W * 0.62
  );
  glow.addColorStop(0, "rgba(255, 208, 150, 0.58)");
  glow.addColorStop(0.45, "rgba(246, 172, 104, 0.2)");
  glow.addColorStop(1, "rgba(246, 172, 104, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Soft haze bands
  for (let i = 0; i < 5; i++) {
    const bandY = H * (0.52 + i * 0.1);
    const band = ctx.createLinearGradient(0, bandY, W, bandY + 48);
    band.addColorStop(0, "rgba(255,255,255,0)");
    band.addColorStop(0.5, "rgba(255, 228, 198, 0.07)");
    band.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = band;
    ctx.fillRect(0, bandY, W, 84);
  }

  // Frosted glass panel
  const px = 70;
  const py = isPortrait ? 300 : 70;
  const pw = W - px * 2;
  const ph = isPortrait ? 1320 : H - py * 2;
  const pad = 56;
  const left = px + pad;
  const right = px + pw - pad;
  const contentWidth = pw - pad * 2;

  roundRect(ctx, px, py, pw, ph, 46);
  ctx.fillStyle = "rgba(42, 32, 22, 0.86)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.36)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Inset top highlight
  const highlight = ctx.createLinearGradient(left, py, right, py);
  highlight.addColorStop(0, "rgba(255,255,255,0.28)");
  highlight.addColorStop(1, "rgba(255,255,255,0.04)");
  ctx.strokeStyle = highlight;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(px + 34, py + 3);
  ctx.lineTo(px + pw - 34, py + 3);
  ctx.stroke();

  let cy = py + pad;

  // Logo tile
  const tile = 64;
  roundRect(ctx, left, cy, tile, tile, 18);
  ctx.fillStyle = "#B5F5DA";
  ctx.fill();
  ctx.strokeStyle = "#0B2024";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(left + 16, cy + 22);
  ctx.lineTo(left + 39, cy + 22);
  ctx.arc(left + 39, cy + 18, 6, Math.PI * 0.5, Math.PI * 1.5, true);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(left + 16, cy + 33);
  ctx.lineTo(left + 45, cy + 33);
  ctx.arc(left + 45, cy + 38, 6, Math.PI * 1.5, Math.PI * 0.5, false);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(left + 16, cy + 44);
  ctx.lineTo(left + 32, cy + 44);
  ctx.stroke();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 34px Manrope, Inter, 'Segoe UI', sans-serif";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("SmogSense AI", left + 84, cy + 42);

  drawPill(
    ctx,
    "Synthetic Sample",
    right,
    cy + 8,
    48,
    "#FFF2DC",
    "#75450D"
  );

  cy += 98;

  // City · date
  ctx.fillStyle = "#C8FAE5";
  ctx.font = "600 27px Inter, 'Segoe UI', sans-serif";
  ctx.fillText(`${city} · ${dateLabel}`, left, cy + 28);
  cy += 54;

  // Big forecast
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "700 132px Manrope, Inter, 'Segoe UI', sans-serif";
  ctx.fillText(forecastText, left, cy + 118);
  const valueWidth = ctx.measureText(forecastText).width;
  ctx.fillStyle = "#C8FAE5";
  ctx.font = "600 36px Manrope, Inter, 'Segoe UI', sans-serif";
  ctx.fillText(forecastUnit, left + Math.min(valueWidth, contentWidth - 160) + 18, cy + 112);
  cy += 136;

  // Subtitle
  ctx.fillStyle = "#EAF3FF";
  ctx.font = "400 24px Inter, 'Segoe UI', sans-serif";
  ctx.fillText("Predicted next-day daily mean PM2.5", left, cy + 26);
  cy += 70;

  // Divider
  ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(left, cy);
  ctx.lineTo(right, cy);
  ctx.stroke();
  cy += 48;

  // Metadata 2x2
  const colGap = 44;
  const colWidth = (contentWidth - colGap) / 2;
  const rows: [string, string][][] = [
    [
      ["Observed timestamp", observedTimestamp],
      ["Data source", dataSource],
    ],
    [
      ["Validation MAE", maeText],
      ["Guidance", guidance],
    ],
  ];
  const rowHeight = isPortrait ? 150 : 118;
  rows.forEach((row, rowIndex) => {
    row.forEach(([label, value], colIndex) => {
      const x = left + colIndex * (colWidth + colGap);
      const y = cy + rowIndex * rowHeight;
      ctx.fillStyle = "rgba(234, 243, 255, 0.82)";
      ctx.font = "400 21px Inter, 'Segoe UI', sans-serif";
      ctx.fillText(label, x, y);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "600 24px Inter, 'Segoe UI', sans-serif";
      wrapText(ctx, value, x, y + 34, colWidth, 30, 2);
    });
  });

  // Footer inside panel
  const footerY = py + ph - pad;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(left, footerY - 78);
  ctx.lineTo(right, footerY - 78);
  ctx.stroke();

  ctx.fillStyle = "#C8FAE5";
  ctx.font = "600 21px Inter, 'Segoe UI', sans-serif";
  ctx.fillText(
    "Illustrative prototype · Synthetic sample data",
    left,
    footerY - 32
  );
  ctx.fillStyle = "rgba(234, 243, 255, 0.82)";
  ctx.font = "400 20px Inter, 'Segoe UI', sans-serif";
  ctx.fillText(
    "Forecasts and general health-awareness information only. Not a medical service.",
    left,
    footerY
  );

  const link = document.createElement("a");
  link.download = `smogsense-alert-${city.toLowerCase().replace(/\s+/g, "-")}-${format}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

// Kitchen Table — small SVG charts, drawn from numbers, no libraries.
// Every chart is labelled with its real figures so it reads even as a still
// image: the donut carries a legend with amounts, the bars carry values.

export function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Donut of spending by category. `slices` is [{label, value, color}].
export function spendingDonut(slices, total) {
  const size = 190;
  const radius = 74;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const segments = slices
    .filter((s) => s.value > 0)
    .map((s) => {
      const frac = total > 0 ? s.value / total : 0;
      const dash = frac * circumference;
      const piece = `<circle cx="95" cy="95" r="${radius}" fill="none" stroke="${s.color}" stroke-width="26" stroke-dasharray="${dash.toFixed(2)} ${(circumference - dash).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" />`;
      offset += dash;
      return piece;
    })
    .join("");
  const legend = slices
    .filter((s) => s.value > 0)
    .map(
      (s) =>
        `<li><span class="dot" style="background:${s.color}"></span>${escapeHtml(s.label)} <strong>$${s.value.toLocaleString("en-US", { maximumFractionDigits: 0 })}</strong></li>`,
    )
    .join("");
  return `<div class="donut-wrap">
    <svg class="donut" viewBox="0 0 190 190" role="img" aria-label="Spending by category, total $${total.toLocaleString("en-US", { maximumFractionDigits: 0 })}">
      <circle cx="95" cy="95" r="${radius}" fill="none" stroke="#eee7d8" stroke-width="26" />
      ${segments}
      <text x="95" y="90" text-anchor="middle" class="donut-total">$${total.toLocaleString("en-US", { maximumFractionDigits: 0 })}</text>
      <text x="95" y="110" text-anchor="middle" class="donut-label">spent</text>
    </svg>
    <ul class="legend">${legend}</ul>
  </div>`;
}

// Grouped bars: income vs spending for a list of months.
// `rows` is [{label, income, spending}].
export function cashflowBars(rows) {
  const width = 560;
  const height = 240;
  const padLeft = 46;
  const padBottom = 28;
  const padTop = 16;
  const chartW = width - padLeft - 8;
  const chartH = height - padTop - padBottom;
  const max = Math.max(1, ...rows.flatMap((r) => [r.income, r.spending]));
  const step = Math.ceil(max / 4 / 500) * 500;
  const top = step * 4;
  const y = (v) => padTop + chartH - (v / top) * chartH;
  const grid = [0, 1, 2, 3, 4]
    .map((i) => {
      const gy = y(step * i);
      return `<line x1="${padLeft}" y1="${gy}" x2="${width - 8}" y2="${gy}" class="grid-line" /><text x="${padLeft - 6}" y="${gy + 4}" text-anchor="end" class="axis-label">$${((step * i) / 1000).toFixed(0)}k</text>`;
    })
    .join("");
  const slot = chartW / rows.length;
  const barW = Math.min(26, slot / 4);
  const bars = rows
    .map((r, i) => {
      const cx = padLeft + slot * i + slot / 2;
      const incomeH = (r.income / top) * chartH;
      const spendH = (r.spending / top) * chartH;
      return `<rect x="${(cx - barW - 3).toFixed(1)}" y="${(y(r.income)).toFixed(1)}" width="${barW}" height="${incomeH.toFixed(1)}" rx="3" class="bar-income" />
      <rect x="${(cx + 3).toFixed(1)}" y="${(y(r.spending)).toFixed(1)}" width="${barW}" height="${spendH.toFixed(1)}" rx="3" class="bar-spending" />
      <text x="${cx}" y="${height - 8}" text-anchor="middle" class="axis-label">${escapeHtml(r.label)}</text>
      <text x="${cx}" y="${(y(r.income) - 5).toFixed(1)}" text-anchor="middle" class="bar-value">$${(r.income / 1000).toFixed(1)}k</text>`;
    })
    .join("");
  return `<svg class="bars" viewBox="0 0 ${width} ${height}" role="img" aria-label="Income versus spending by month">
    ${grid}${bars}
  </svg>
  <p class="chart-key"><span><i class="key-income"></i>Income</span><span><i class="key-spending"></i>Spending</span></p>`;
}

// Horizontal progress bar with a labelled fill.
export function progressBar(pct, tone) {
  const clamped = Math.max(0, Math.min(100, pct));
  const over = pct > 100;
  return `<div class="bar-track"><div class="bar-fill ${tone ?? ""} ${over ? "is-over" : ""}" style="width:${over ? 100 : clamped}%"></div></div>`;
}

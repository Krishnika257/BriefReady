/** Render a paginated PDF locally, using the browser's fonts for Unicode text. */
export async function downloadHandoff(name: string, markdown: string) {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const width = 1240, height = 1754, margin = 88, bottom = height - 105;
  const pages: HTMLCanvasElement[] = [];
  let canvas: HTMLCanvasElement;
  let ctx: CanvasRenderingContext2D;
  let y = 0;
  function newPage() {
    canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Your browser could not prepare the PDF.');
    ctx = context;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#315b86'; ctx.fillRect(0, 0, width, 15);
    ctx.font = 'bold 22px Arial, sans-serif'; ctx.fillStyle = '#315b86'; ctx.fillText('BRIEFREADY  /  PROJECT HANDOFF', margin, 63);
    ctx.fillStyle = '#d5e4ef'; ctx.fillRect(margin, 82, width - margin * 2, 2);
    pages.push(canvas); y = 125;
  }
  function write(text: string, size: number, bold: boolean, color: string, gap: number) {
    const lineHeight = Math.round(size * 1.4);
    const setFont = () => { ctx.font = `${bold ? 'bold ' : ''}${size}px Arial, sans-serif`; ctx.fillStyle = color; };
    setFont();
    const lines: string[] = [];
    let line = '';
    for (const word of text.split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width <= width - margin * 2) { line = candidate; continue; }
      if (line) lines.push(line);
      line = '';
      for (const char of word) {
        if (line && ctx.measureText(line + char).width > width - margin * 2) { lines.push(line); line = ''; }
        line += char;
      }
    }
    if (line) lines.push(line);
    for (const entry of lines) {
      if (y + lineHeight > bottom) { newPage(); setFont(); }
      ctx.fillText(entry, margin, y + size); y += lineHeight;
    }
    y += gap;
  }
  newPage();
  write(name.trim() || 'Project brief', 46, true, '#182b3c', 20);
  for (const raw of markdown.split('\n')) {
    const line = raw.trim();
    if (!line) { y += 10; continue; }
    if (/^#\s+Project brief\s*$/i.test(line)) continue;
    const heading = line.match(/^#{1,6}\s+(.+)$/);
    if (heading) { if (y + 85 > bottom) newPage(); write(heading[1], 32, true, '#315b86', 8); continue; }
    const field = line.match(/^\*\*(.+?)\*\*\s*(.*)$/);
    if (field) {
      if (y + 85 > bottom) newPage();
      write(field[1].replace(/:$/, ''), 26, true, '#315b86', 2);
      write(field[2].replace(/\*\*/g, ''), 25, false, '#243747', 10);
    } else write(line.replace(/^[-*]\s+/, '• ').replace(/\*\*/g, ''), 25, false, '#243747', 6);
  }
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i], footer = page.getContext('2d')!;
    footer.fillStyle = '#d5e4ef'; footer.fillRect(margin, height - 72, width - margin * 2, 2);
    footer.font = '20px Arial, sans-serif'; footer.fillStyle = '#536b7f';
    footer.fillText(`Page ${i + 1} of ${pages.length}`, margin, height - 38);
    if (i) pdf.addPage();
    pdf.addImage(page.toDataURL('image/jpeg', 0.94), 'JPEG', 0, 0, 210, 297);
    await new Promise<void>(resolve => setTimeout(resolve, 0));
  }
  const filename = (name.trim() || 'project-brief').replace(/[^\p{L}\p{N} _-]/gu, '').replace(/\s+/g, '-').slice(0, 70) || 'project-brief';
  pdf.save(`${filename}-handoff.pdf`);
}

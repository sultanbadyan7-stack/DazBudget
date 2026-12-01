import * as XLSX from 'xlsx';
import { Category, CurrencyCode, DateFormatPattern, Transaction } from '../types';
import { formatAmountPlain, formatDate, getCurrencySymbol, getTodayISO } from './formatters';

export interface ReportExportPayload {
  transactions: Transaction[];
  categories: Category[];
  fromDate: string;
  toDate: string;
  dataTypeLabel: string;
  categoryLabel: string;
  currency: CurrencyCode;
  dateFormat: DateFormatPattern;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
}

function getCategoryName(categories: Category[], id: string): string {
  return categories.find((c) => c.id === id)?.name ?? 'أخرى';
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportReportToExcel(payload: ReportExportPayload): Promise<string> {
  const { transactions, categories, fromDate, toDate, dateFormat } = payload;

  const expensesRows = transactions
    .filter((t) => t.type === 'expense')
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((t) => ({
      التاريخ: formatDate(t.date, dateFormat),
      الوصف: t.description || '—',
      التصنيف: getCategoryName(categories, t.categoryId),
      المبلغ: Number(t.amount.toFixed(2)),
    }));

  const incomeRows = transactions
    .filter((t) => t.type === 'income')
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((t) => ({
      التاريخ: formatDate(t.date, dateFormat),
      الوصف: t.description || '—',
      التصنيف: getCategoryName(categories, t.categoryId),
      المبلغ: Number(t.amount.toFixed(2)),
    }));

  const wb = XLSX.utils.book_new();
  wb.Workbook = { Views: [{ RTL: true }] };

  const headers = ['التاريخ', 'الوصف', 'التصنيف', 'المبلغ'];

  const wsExpenses = XLSX.utils.json_to_sheet(expensesRows, { header: headers });
  wsExpenses['!cols'] = [{ wch: 16 }, { wch: 36 }, { wch: 18 }, { wch: 14 }];
  wsExpenses['!views'] = [{ rightToLeft: true }];
  if (expensesRows.length === 0) {
    XLSX.utils.sheet_add_aoa(wsExpenses, [headers], { origin: 'A1' });
  }

  const wsIncome = XLSX.utils.json_to_sheet(incomeRows, { header: headers });
  wsIncome['!cols'] = [{ wch: 16 }, { wch: 36 }, { wch: 18 }, { wch: 14 }];
  wsIncome['!views'] = [{ rightToLeft: true }];
  if (incomeRows.length === 0) {
    XLSX.utils.sheet_add_aoa(wsIncome, [headers], { origin: 'A1' });
  }

  XLSX.utils.book_append_sheet(wb, wsExpenses, 'المصاريف');
  XLSX.utils.book_append_sheet(wb, wsIncome, 'الدخل');

  const arrayBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([arrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const filename = `تقرير-مالي-${fromDate}-إلى-${toDate}.xlsx`;
  triggerDownload(blob, filename);
  return filename;
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function buildPdfFromJpegs(pages: { bytes: Uint8Array; width: number; height: number }[]): Blob {
  const chunks: Uint8Array[] = [];
  const encoder = new TextEncoder();
  const offsets: number[] = [];
  let cursor = 0;

  const pushBytes = (data: Uint8Array) => {
    chunks.push(data);
    cursor += data.length;
  };
  const pushStr = (str: string) => {
    pushBytes(encoder.encode(str));
  };

  pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  const pageObjIds: number[] = [];
  let nextObjId = 3; // 1 = Catalog, 2 = Pages

  const pageRecords: {
    pageId: number;
    contentId: number;
    imageId: number;
    bytes: Uint8Array;
    width: number;
    height: number;
  }[] = [];

  for (const page of pages) {
    const pageId = nextObjId++;
    const contentId = nextObjId++;
    const imageId = nextObjId++;
    pageObjIds.push(pageId);
    pageRecords.push({
      pageId,
      contentId,
      imageId,
      bytes: page.bytes,
      width: page.width,
      height: page.height,
    });
  }

  // Object 1: Catalog
  offsets[1] = cursor;
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // Object 2: Pages
  offsets[2] = cursor;
  pushStr(`2 0 obj\n<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjIds.length} >>\nendobj\n`);

  const ptWidth = 595.28;
  const ptHeight = 841.89;

  for (const rec of pageRecords) {
    // Page object
    offsets[rec.pageId] = cursor;
    pushStr(
      `${rec.pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ptWidth} ${ptHeight}] /Resources << /XObject << /Im0 ${rec.imageId} 0 R >> >> /Contents ${rec.contentId} 0 R >>\nendobj\n`
    );

    // Content stream
    const streamStr = `q\n${ptWidth} 0 0 ${ptHeight} 0 0 cm\n/Im0 Do\nQ\n`;
    offsets[rec.contentId] = cursor;
    pushStr(`${rec.contentId} 0 obj\n<< /Length ${streamStr.length} >>\nstream\n${streamStr}endstream\nendobj\n`);

    // Image XObject
    offsets[rec.imageId] = cursor;
    pushStr(
      `${rec.imageId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${rec.width} /Height ${rec.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${rec.bytes.length} >>\nstream\n`
    );
    pushBytes(rec.bytes);
    pushStr('\nendstream\nendobj\n');
  }

  const totalObjs = nextObjId;
  const xrefOffset = cursor;
  pushStr(`xref\n0 ${totalObjs}\n`);
  pushStr('0000000000 65535 f \n');
  for (let id = 1; id < totalObjs; id += 1) {
    const off = String(offsets[id] ?? 0).padStart(10, '0');
    pushStr(`${off} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  const totalLength = chunks.reduce((sum, arr) => sum + arr.length, 0);
  const merged = new Uint8Array(totalLength);
  let pos = 0;
  for (const c of chunks) {
    merged.set(c, pos);
    pos += c.length;
  }
  return new Blob([merged], { type: 'application/pdf' });
}

function truncateTextToWidth(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let result = text;
  while (result.length > 1 && ctx.measureText(`${result}…`).width > maxWidth) {
    result = result.slice(0, -1);
  }
  return `${result}…`;
}

export async function exportReportToPdf(payload: ReportExportPayload): Promise<string> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const {
    transactions,
    categories,
    fromDate,
    toDate,
    dataTypeLabel,
    categoryLabel,
    currency,
    dateFormat,
    totalIncome,
    totalExpenses,
    balance,
  } = payload;

  const sorted = [...transactions].sort((a, b) => b.date.localeCompare(a.date));
  const width = 1190;
  const height = 1684;
  const margin = 72;
  const contentWidth = width - margin * 2;
  const fontFamily = '"IBM Plex Sans Arabic", system-ui, -apple-system, sans-serif';

  const pages: { bytes: Uint8Array; width: number; height: number }[] = [];

  const createPageCanvas = (): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('تعذر تهيئة أداة إنشاء ملف PDF');
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.direction = 'rtl';
    ctx.textBaseline = 'middle';
    return { canvas, ctx };
  };

  let { canvas, ctx } = createPageCanvas();
  let y = margin;

  // Header on page 1
  ctx.fillStyle = '#1F2933';
  ctx.font = `700 32px ${fontFamily}`;
  ctx.textAlign = 'right';
  ctx.fillText('التقرير المالي الشخصي', width - margin, y + 20);

  ctx.fillStyle = '#52606D';
  ctx.font = `400 18px ${fontFamily}`;
  ctx.textAlign = 'left';
  ctx.fillText(`تاريخ الإصدار: ${formatDate(getTodayISO(), dateFormat)}`, margin, y + 20);

  y += 56;

  // Metadata line
  ctx.fillStyle = '#52606D';
  ctx.font = `400 18px ${fontFamily}`;
  ctx.textAlign = 'right';
  const metaText = `النطاق: من ${formatDate(fromDate, dateFormat)} إلى ${formatDate(toDate, dateFormat)}   |   البيانات: ${dataTypeLabel}   |   التصنيف: ${categoryLabel}`;
  ctx.fillText(metaText, width - margin, y + 12);

  y += 42;

  // Divider
  ctx.strokeStyle = '#D9DEE3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(margin, y);
  ctx.lineTo(width - margin, y);
  ctx.stroke();

  y += 28;

  // Summary strip (4 boxes)
  const boxGap = 16;
  const boxWidth = (contentWidth - boxGap * 3) / 4;
  const boxHeight = 96;
  const summaryItems = [
    { label: 'مجموع الدخل', value: formatAmountPlain(totalIncome, currency), color: '#2F7D4F' },
    { label: 'مجموع المصاريف', value: formatAmountPlain(totalExpenses, currency), color: '#B3402F' },
    {
      label: 'الرصيد',
      value: formatAmountPlain(balance, currency),
      color: balance < 0 ? '#B3402F' : '#1F2933',
    },
    { label: 'عدد العمليات', value: String(sorted.length), color: '#1F2933' },
  ];

  summaryItems.forEach((item, idx) => {
    const bx = width - margin - (idx + 1) * boxWidth - idx * boxGap;
    ctx.fillStyle = '#FAFAF7';
    ctx.fillRect(bx, y, boxWidth, boxHeight);
    ctx.strokeStyle = '#D9DEE3';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, y, boxWidth, boxHeight);

    ctx.fillStyle = '#52606D';
    ctx.font = `500 16px ${fontFamily}`;
    ctx.textAlign = 'right';
    ctx.fillText(item.label, bx + boxWidth - 18, y + 30);

    ctx.fillStyle = item.color;
    ctx.font = `700 22px ${fontFamily}`;
    ctx.fillText(item.value, bx + boxWidth - 18, y + 66);
  });

  y += boxHeight + 36;

  // Table header helper
  const colWidths = {
    date: 170,
    type: 110,
    category: 180,
    amount: 190,
    description: contentWidth - (170 + 110 + 180 + 190),
  };

  const drawTableHeader = (startY: number): number => {
    const headerH = 48;
    ctx.fillStyle = '#FAFAF7';
    ctx.fillRect(margin, startY, contentWidth, headerH);
    ctx.strokeStyle = '#D9DEE3';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(margin, startY);
    ctx.lineTo(width - margin, startY);
    ctx.moveTo(margin, startY + headerH);
    ctx.lineTo(width - margin, startY + headerH);
    ctx.stroke();

    ctx.fillStyle = '#1F2933';
    ctx.font = `700 17px ${fontFamily}`;
    ctx.textAlign = 'right';

    let x = width - margin - 14;
    ctx.fillText('التاريخ', x, startY + headerH / 2);
    x -= colWidths.date;
    ctx.fillText('النوع', x, startY + headerH / 2);
    x -= colWidths.type;
    ctx.fillText('التصنيف', x, startY + headerH / 2);
    x -= colWidths.category;
    ctx.fillText('الوصف', x, startY + headerH / 2);

    ctx.textAlign = 'left';
    ctx.fillText(`المبلغ (${getCurrencySymbol(currency)})`, margin + 14, startY + headerH / 2);
    return startY + headerH;
  };

  const drawFooter = (pageNum: number) => {
    ctx.fillStyle = '#52606D';
    ctx.font = `400 14px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.fillText(`صفحة ${pageNum}`, width / 2, height - 36);
  };

  y = drawTableHeader(y);

  const rowH = 46;
  let pageNumber = 1;

  for (const tx of sorted) {
    if (y + rowH > height - margin - 24) {
      drawFooter(pageNumber);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      pages.push({
        bytes: base64ToUint8Array(dataUrl.split(',')[1]),
        width,
        height,
      });

      pageNumber += 1;
      ({ canvas, ctx } = createPageCanvas());
      y = margin;
      ctx.fillStyle = '#1F2933';
      ctx.font = `700 20px ${fontFamily}`;
      ctx.textAlign = 'right';
      ctx.fillText('التقرير المالي الشخصي (تابع)', width - margin, y + 14);
      y += 42;
      y = drawTableHeader(y);
    }

    ctx.strokeStyle = '#E6EAEE';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(margin, y + rowH);
    ctx.lineTo(width - margin, y + rowH);
    ctx.stroke();

    ctx.font = `400 16px ${fontFamily}`;
    ctx.textAlign = 'right';
    let x = width - margin - 14;

    ctx.fillStyle = '#1F2933';
    ctx.fillText(formatDate(tx.date, dateFormat), x, y + rowH / 2);
    x -= colWidths.date;

    ctx.fillStyle = tx.type === 'income' ? '#2F7D4F' : '#B3402F';
    ctx.fillText(tx.type === 'income' ? 'دخل' : 'مصروف', x, y + rowH / 2);
    x -= colWidths.type;

    ctx.fillStyle = '#1F2933';
    const catName = truncateTextToWidth(ctx, getCategoryName(categories, tx.categoryId), colWidths.category - 18);
    ctx.fillText(catName, x, y + rowH / 2);
    x -= colWidths.category;

    ctx.fillStyle = '#52606D';
    const desc = truncateTextToWidth(ctx, tx.description || '—', colWidths.description - 18);
    ctx.fillText(desc, x, y + rowH / 2);

    ctx.textAlign = 'left';
    ctx.font = `700 16px ${fontFamily}`;
    ctx.fillStyle = tx.type === 'income' ? '#2F7D4F' : '#B3402F';
    ctx.fillText(formatAmountPlain(tx.amount, currency), margin + 14, y + rowH / 2);

    y += rowH;
  }

  drawFooter(pageNumber);
  const lastDataUrl = canvas.toDataURL('image/jpeg', 0.92);
  pages.push({
    bytes: base64ToUint8Array(lastDataUrl.split(',')[1]),
    width,
    height,
  });

  const pdfBlob = buildPdfFromJpegs(pages);
  const filename = `تقرير-مالي-${fromDate}-إلى-${toDate}.pdf`;
  triggerDownload(pdfBlob, filename);
  return filename;
}

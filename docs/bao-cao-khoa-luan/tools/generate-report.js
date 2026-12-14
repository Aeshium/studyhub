const fs = require("fs");
const path = require("path");
const sharp = require("C:\\Users\\ASUS\\.copilot\\session-state\\3f3bb0bb-91c5-4ae4-950b-bfd611a5571a\\tools\\node_modules\\sharp");
const docx = require("C:\\Users\\ASUS\\.copilot\\session-state\\3f3bb0bb-91c5-4ae4-950b-bfd611a5571a\\tools\\node_modules\\docx");

const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow,
  TableCell, WidthType, AlignmentType, PageBreak,
  Header, Footer, PageNumber, SectionType, ShadingType
} = docx;

const reportDir = path.resolve(__dirname, "..");
const repoRoot = path.resolve(reportDir, "..", "..");
const mdPath = path.join(reportDir, "BAO_CAO_STUDYHUB.md");
const outPath = path.join(reportDir, "BAO_CAO_KHOA_LUAN_STUDYHUB.rebuilt.docx");
const md = fs.readFileSync(mdPath, "utf8");

const children = [];

function addTextLine(text, options = {}) {
  const runs = [{ text, font: "Times New Roman", size: 28, bold: !!options.bold }];
  children.push(new Paragraph({
    alignment: options.alignment || AlignmentType.JUSTIFIED,
    spacing: { line: 360, after: options.after ?? 120 },
    indent: options.indent ? { firstLine: 720 } : undefined,
    children: runs.map(r => new TextRun(r)),
  }));
}

function addCover() {
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 180 },
    children: [new TextRun({ text: "TRƯỜNG CAO ĐẲNG VMU", bold: true, font: "Times New Roman", size: 32 })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 900 },
    children: [new TextRun({ text: "KHOA CÔNG NGHỆ THÔNG TIN", bold: true, font: "Times New Roman", size: 32 })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 300 },
    children: [new TextRun({ text: "BÁO CÁO KHÓA LUẬN TỐT NGHIỆP", bold: true, font: "Times New Roman", size: 36 })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 900 },
    children: [new TextRun({ text: "[CẦN XÁC NHẬN TÊN ĐỀ TÀI CHÍNH THỨC]", bold: true, font: "Times New Roman", size: 30 })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 180 },
    children: [new TextRun({ text: "STUDYHUB - HỌC TẬP VÀ KHẢO THÍ TRỰC TUYẾN", bold: true, font: "Times New Roman", size: 32 })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 1200, after: 100 },
    children: [new TextRun({ text: "Sinh viên thực hiện:", bold: true, font: "Times New Roman", size: 28 })],
  }));
  for (const line of ["Phạm Văn Hải - 65490", "Ngô Hải Anh - 65082", "Ngô Quang Thành - 65093", "Phan Anh Ngọc - 65090", "Nguyễn Tuấn Kiệt - 65087"]) {
    children.push(new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [new TextRun({ text: line, font: "Times New Roman", size: 28 })],
    }));
  }
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 700, after: 80 },
    children: [new TextRun({ text: "Giảng viên hướng dẫn: Đoàn Thị Hồi", bold: true, font: "Times New Roman", size: 28 })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 700 },
    children: [new TextRun({ text: "Năm 2026", bold: true, font: "Times New Roman", size: 28 })],
  }));
  children.push(new Paragraph({ children: [new PageBreak()] }));
}

function addTocPlaceholder() {
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 300 },
    children: [new TextRun({ text: "MỤC LỤC", bold: true, font: "Times New Roman", size: 32 })],
  }));
  children.push(new Paragraph({
    children: [
      new TextRun({ text: "Cập nhật mục lục trong Microsoft Word: chọn toàn bộ mục lục, nhấn F9.", italics: true, font: "Times New Roman", size: 24 }),
    ],
  }));
  for (const item of ["LỜI CẢM ƠN", "CHƯƠNG 1. TỔNG QUAN", "CHƯƠNG 2. CƠ SỞ LÝ THUYẾT", "CHƯƠNG 3. PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG", "CHƯƠNG 4. CÀI ĐẶT VÀ TRIỂN KHAI", "CHƯƠNG 5. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN", "TÀI LIỆU THAM KHẢO"]) {
    children.push(new Paragraph({
      spacing: { after: 100 },
      children: [new TextRun({ text: item, font: "Times New Roman", size: 28 })],
    }));
  }
  children.push(new Paragraph({ children: [new PageBreak()] }));
}

async function addImage(mdAlt, imagePath) {
  let resolvedImagePath = imagePath;
  if (resolvedImagePath.startsWith("../../")) {
    resolvedImagePath = "../" + resolvedImagePath.slice(6);
  }
  const abs = path.resolve(path.dirname(mdPath), resolvedImagePath);
  let selectedAbs = abs;
  if (path.basename(abs).startsWith("erd-") && abs.toLowerCase().endsWith(".svg")) {
    const pngAbs = abs.replace(/\.svg$/i, ".png");
    if (fs.existsSync(pngAbs)) selectedAbs = pngAbs;
  }
  if (!fs.existsSync(selectedAbs)) {
    addTextLine(`[Không tìm thấy hình: ${imagePath}]`, { indent: false });
    return;
  }
  let data;
  if (selectedAbs.toLowerCase().endsWith(".svg")) {
    data = await sharp(selectedAbs).png({ compressionLevel: 9 }).toBuffer();
  } else {
    data = fs.readFileSync(selectedAbs);
  }
  let width = 620;
  let height = 360;
  if (selectedAbs.toLowerCase().endsWith(".png") || selectedAbs.toLowerCase().endsWith(".jpg") || selectedAbs.toLowerCase().endsWith(".jpeg")) {
    try {
      const meta = await sharp(data).metadata();
      if (meta.width && meta.height) {
        const maxW = 620;
        const maxH = path.basename(selectedAbs).startsWith("erd-") ? 460 : 420;
        const scale = Math.min(maxW / meta.width, maxH / meta.height);
        width = Math.round(meta.width * scale);
        height = Math.round(meta.height * scale);
      }
    } catch {}
  }
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 120, after: 120 },
    keepNext: true,
    keepLines: true,
    children: [new docx.ImageRun({ data, transformation: { width, height } })],
  }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 180 },
    keepLines: true,
    children: [new TextRun({ text: mdAlt, italics: true, font: "Times New Roman", size: 24 })],
  }));
}

async function build() {
  addCover();
  addTocPlaceholder();

  const lines = md.split(/\r?\n/);
  let tableBuffer = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    if (line.trim() === "---") continue;
    if (line.startsWith("|") && line.endsWith("|")) {
      if (!tableBuffer) tableBuffer = [];
      tableBuffer.push(line);
      continue;
    } else if (tableBuffer) {
      await flushTable(tableBuffer);
      tableBuffer = null;
    }

    if (line.startsWith("# ")) {
      const title = line.slice(2).trim();
      if (title === "BÁO CÁO KHÓA LUẬN TỐT NGHIỆP") continue;
      if (title.startsWith("CHƯƠNG") || title.startsWith("TÀI LIỆU")) {
        children.push(new Paragraph({ children: [new PageBreak()] }));
      }
      children.push(new Paragraph({
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 240, after: 240 },
        keepNext: true,
        keepLines: true,
        children: [new TextRun({ text: title, bold: true, font: "Times New Roman", size: 30 })],
      }));
      continue;
    }
    if (line.startsWith("## ")) {
      children.push(new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 180, after: 120 },
        keepNext: true,
        keepLines: true,
        children: [new TextRun({ text: line.slice(3).trim(), bold: true, font: "Times New Roman", size: 28 })],
      }));
      continue;
    }
    if (line.startsWith("### ")) {
      children.push(new Paragraph({
        heading: HeadingLevel.HEADING_3,
        spacing: { before: 140, after: 100 },
        keepNext: true,
        keepLines: true,
        children: [new TextRun({ text: line.slice(4).trim(), bold: true, font: "Times New Roman", size: 26 })],
      }));
      continue;
    }
    const imageMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imageMatch) {
      await addImage(imageMatch[1], decodeURI(imageMatch[2]).replaceAll("%20", " "));
      continue;
    }
    if (line.startsWith("- ")) {
      children.push(new Paragraph({
        bullet: { level: 0 },
        spacing: { line: 360, after: 60 },
        indent: { left: 720, hanging: 360 },
        children: [new TextRun({ text: line.slice(2).trim(), font: "Times New Roman", size: 28 })],
      }));
      continue;
    }
    if (/^\d+\.\s/.test(line)) {
      const m = line.match(/^(\d+)\.\s(.*)$/);
      children.push(new Paragraph({
        spacing: { line: 360, after: 60 },
        indent: { left: 720, hanging: 360 },
        children: [
          new TextRun({ text: `${m[1]}.`, font: "Times New Roman", size: 28 }),
          new TextRun({ text: ` ${m[2]}`, font: "Times New Roman", size: 28 }),
        ],
      }));
      continue;
    }
    if (/^\*\*Hình /.test(line)) continue;
    addTextLine(line.replace(/\*\*/g, ""), { indent: true });
  }
  if (tableBuffer) await flushTable(tableBuffer);

  async function flushTable(rows) {
    const parsed = rows.filter(r => {
      const cells = r.split("|").slice(1, -1).map(c => c.trim());
      return !cells.every(c => /^:?[-]+:?$/u.test(c));
    }).map(r => r.split("|").slice(1, -1).map(c => c.trim()));
    if (!parsed.length) return;
    const tableRows = parsed.map((row, ri) => new TableRow({
      children: row.map(cell => new TableCell({
        shading: ri === 0 ? { fill: "D9EAF7", type: ShadingType.CLEAR } : undefined,
        margins: { top: 80, bottom: 80, left: 80, right: 80 },
        children: [new Paragraph({
          spacing: { after: 20 },
          alignment: AlignmentType.LEFT,
          children: [new TextRun({ text: cell, bold: ri === 0, font: "Times New Roman", size: 22 })],
        })],
      })),
    }));
    children.push(new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: tableRows,
    }));
    children.push(new Paragraph({ spacing: { after: 160 } }));
  }

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: "Times New Roman", size: 28, color: "000000" },
          paragraph: { spacing: { line: 360, after: 120 }, alignment: AlignmentType.JUSTIFIED },
        },
      },
    },
    sections: [{
      properties: {
        page: {
          margin: { top: 1134, bottom: 1134, left: 1701, right: 1134 },
        },
        type: SectionType.NEXT_PAGE,
      },
      headers: {
        default: new Header({ children: [] }),
      },
      footers: {
        default: new Footer({
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: "Trang ", font: "Times New Roman", size: 24 }),
              new TextRun({ children: [PageNumber.CURRENT], font: "Times New Roman", size: 24 }),
            ],
          })],
        }),
      },
      children,
    }],
  });

  const buffer = await Packer.toBuffer(doc);
  fs.writeFileSync(outPath, buffer);
  console.log(outPath);
}

build().catch(err => {
  console.error(err);
  process.exit(1);
});

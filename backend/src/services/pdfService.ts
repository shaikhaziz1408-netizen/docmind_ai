import fs from "fs";
// pdf-parse has no proper ESM/TS types export shape - require works reliably with esModuleInterop
// eslint-disable-next-line @typescript-eslint/no-var-requires
const pdfParse = require("pdf-parse");

export interface PdfExtractResult {
  text: string;
  numPages: number;
}

export const extractTextFromPdf = async (filePath: string): Promise<PdfExtractResult> => {
  const buffer = fs.readFileSync(filePath);
  const data = await pdfParse(buffer);
  return {
    text: data.text || "",
    numPages: data.numpages || 0,
  };
};

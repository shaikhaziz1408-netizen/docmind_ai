interface PDFViewerProps {
  fileUrl?: string;
  fileName: string;
}

/**
 * Basic inline PDF preview using the browser's native PDF renderer.
 * fileUrl is optional since this backend doesn't currently expose a
 * static file-serving route - wire one up (e.g. express.static on
 * /uploads) if you want the actual PDF rendered here.
 */
const PDFViewer = ({ fileUrl, fileName }: PDFViewerProps) => {
  if (!fileUrl) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 bg-slate-50 text-slate-400">
        <span className="text-sm">Preview unavailable</span>
        <span className="text-xs">{fileName}</span>
      </div>
    );
  }

  return (
    <iframe title={fileName} src={fileUrl} className="h-full w-full border-0" />
  );
};

export default PDFViewer;

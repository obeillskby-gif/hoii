import type { PreparedPrintSheet } from '../types/print';

interface PrintSheetOutputProps {
  sheets: PreparedPrintSheet[];
}

export function PrintSheetOutput({ sheets }: PrintSheetOutputProps) {
  if (sheets.length === 0) return null;

  return (
    <div className="print-only hidden" aria-hidden="true">
      {sheets.map((sheet) => (
        <div key={sheet.id} className="print-page">
          <img src={sheet.imageUrl} alt={sheet.name} referrerPolicy="no-referrer" />
        </div>
      ))}
    </div>
  );
}

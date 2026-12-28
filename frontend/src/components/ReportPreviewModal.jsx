import React, { useEffect, useState } from 'react';
import { Download, FileText } from 'lucide-react';
import { api } from '../api/client';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';

/**
 * Inline medical report preview modal supporting PDF and JPG/PNG files via authenticated blob fetch.
 */
export function ReportPreviewModal({ report, onClose, notify }) {
  const [objectUrl, setObjectUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!report) {
      setObjectUrl(null);
      setLoading(false);
      return undefined;
    }

    let active = true;
    let createdUrl = null;
    setLoading(true);
    setObjectUrl(null);

    api
      .fetchReportBlob(report.id)
      .then((blob) => {
        if (!active) return;
        const typedBlob = report.mimeType ? new Blob([blob], { type: report.mimeType }) : blob;
        createdUrl = window.URL.createObjectURL(typedBlob);
        setObjectUrl(createdUrl);
      })
      .catch((err) => {
        if (active) {
          notify?.(err.message || 'Could not load report preview.', 'error');
          onClose();
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (createdUrl) {
        window.URL.revokeObjectURL(createdUrl);
      }
    };
  }, [report?.id]);

  if (!report) return null;

  const isPdf =
    report.mimeType === 'application/pdf' ||
    report.originalFilename?.toLowerCase().endsWith('.pdf');

  // Hide browser PDF left sidebar (navpanes=0) and fit page width (view=FitH) for vertical scrolling
  const pdfSrc = isPdf && objectUrl ? `${objectUrl}#navpanes=0&toolbar=0&view=FitH` : objectUrl;

  return (
    <Modal
      open={Boolean(report)}
      onClose={onClose}
      maxWidth="max-w-4xl"
      title={report.title || 'Report Preview'}
      subtitle={`${report.originalFilename} · ${(report.fileSize / 1024).toFixed(0)} KB`}
    >
      {loading ? (
        <div className="py-16 text-center text-sm font-bold text-[#4A4A4A]">
          Loading preview...
        </div>
      ) : objectUrl ? (
        <div className="space-y-4">
          {isPdf ? (
            <iframe
              src={pdfSrc}
              title={report.title}
              className="w-full h-[72vh] rounded-2xl border border-[#1A1A1A]/20 bg-white"
            />
          ) : (
            <div className="bg-white border border-[#1A1A1A]/20 rounded-2xl p-3 max-h-[72vh] overflow-y-auto">
              <img
                src={objectUrl}
                alt={report.title}
                className="w-full h-auto rounded-xl object-contain"
              />
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => api.downloadReport(report.id, report.originalFilename)}
            >
              <Download className="w-4 h-4" /> Download File
            </Button>
          </div>
        </div>
      ) : (
        <div className="py-12 text-center text-sm text-[#4A4A4A]">
          <FileText className="w-8 h-8 mx-auto mb-2 text-[#0D9488]" />
          Unable to render inline preview.
        </div>
      )}
    </Modal>
  );
}

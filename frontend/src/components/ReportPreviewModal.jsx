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
      return undefined;
    }

    let active = true;
    let createdUrl = null;
    setLoading(true);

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

  const isPdf = report?.mimeType === 'application/pdf' || report?.originalFilename?.toLowerCase().endsWith('.pdf');

  return (
    <Modal
      open={Boolean(report)}
      onClose={onClose}
      maxWidth="max-w-3xl"
      title={report?.title || 'Report Preview'}
      subtitle={
        report
          ? `${report.originalFilename} · ${(report.fileSize / 1024).toFixed(0)} KB`
          : ''
      }
    >
      {loading ? (
        <div className="py-16 text-center text-sm font-bold text-[#4A4A4A]">
          Loading preview...
        </div>
      ) : objectUrl ? (
        <div className="space-y-4">
          {isPdf ? (
            <iframe
              src={objectUrl}
              title={report.title}
              className="w-full h-[65vh] rounded-2xl border border-[#1A1A1A]/20 bg-white"
            />
          ) : (
            <div className="bg-white border border-[#1A1A1A]/20 rounded-2xl p-3 flex items-center justify-center">
              <img
                src={objectUrl}
                alt={report.title}
                className="max-h-[65vh] w-auto rounded-xl object-contain"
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

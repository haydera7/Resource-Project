import { describe, expect, it } from 'vitest';
import {
  RESOURCE_SIZE_LIMITS_BYTES,
  validateExamFile,
  validateResourceFile,
} from '@/config/resource-files';

describe('validateResourceFile', () => {
  it('accepts valid PDF, DOCX, PNG, and MP4 files within size limits', () => {
    expect(
      validateResourceFile({
        name: 'notes.pdf',
        type: 'application/pdf',
        size: 1024,
      }).valid,
    ).toBe(true);

    const docx = validateResourceFile({
      name: 'slides.docx',
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      size: 2048,
    });
    expect(docx.valid).toBe(true);
    expect(docx.spec?.requiresConversion).toBe(true);

    expect(
      validateResourceFile({
        name: 'diagram.png',
        type: 'image/png',
        size: 1024,
      }).valid,
    ).toBe(true);

    expect(
      validateResourceFile({
        name: 'lecture.mp4',
        type: 'video/mp4',
        size: 1024 * 1024,
      }).valid,
    ).toBe(true);
  });

  it('rejects empty files', () => {
    const res = validateResourceFile({
      name: 'empty.pdf',
      type: 'application/pdf',
      size: 0,
    });
    expect(res.valid).toBe(false);
    expect(res.error).toMatch(/empty/i);
  });

  it('rejects disallowed extensions', () => {
    const res = validateResourceFile({
      name: 'malware.exe',
      type: 'application/octet-stream',
      size: 100,
    });
    expect(res.valid).toBe(false);
    expect(res.error).toMatch(/unsupported file type/i);
  });

  it('rejects mismatched MIME type and extension', () => {
    const res = validateResourceFile({
      name: 'image.png',
      type: 'application/pdf',
      size: 100,
    });
    expect(res.valid).toBe(false);
    expect(res.error).toMatch(/mime type/i);
  });

  it('rejects oversized files per file kind limit', () => {
    const bigImage = validateResourceFile({
      name: 'photo.jpg',
      type: 'image/jpeg',
      size: RESOURCE_SIZE_LIMITS_BYTES.IMAGE + 1,
    });
    expect(bigImage.valid).toBe(false);
    expect(bigImage.error).toMatch(/10 MB/i);

    const bigDoc = validateResourceFile({
      name: 'book.pdf',
      type: 'application/pdf',
      size: RESOURCE_SIZE_LIMITS_BYTES.DOCUMENT + 1,
    });
    expect(bigDoc.valid).toBe(false);
    expect(bigDoc.error).toMatch(/50 MB/i);
  });
});

describe('validateExamFile', () => {
  it('accepts PDF, DOCX, and images', () => {
    expect(
      validateExamFile({
        name: 'final.pdf',
        type: 'application/pdf',
        size: 1024,
      }).valid,
    ).toBe(true);
    expect(
      validateExamFile({
        name: 'scan.jpg',
        type: 'image/jpeg',
        size: 1024,
      }).valid,
    ).toBe(true);
  });

  it('rejects presentations and videos for examinations', () => {
    const pptx = validateExamFile({
      name: 'slides.pptx',
      type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      size: 1024,
    });
    expect(pptx.valid).toBe(false);
    expect(pptx.error).toMatch(/not allowed here/i);

    const mp4 = validateExamFile({
      name: 'video.mp4',
      type: 'video/mp4',
      size: 1024,
    });
    expect(mp4.valid).toBe(false);
    expect(mp4.error).toMatch(/not allowed here/i);
  });
});

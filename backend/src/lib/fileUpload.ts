import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs/promises';

/**
 * Allowed file types for uploads
 */
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'];

/**
 * File size limits (in bytes)
 */
const FILE_SIZE_LIMITS = {
  listing: 5 * 1024 * 1024, // 5MB for listing images
  profile: 2 * 1024 * 1024, // 2MB for profile pictures
};

/**
 * Upload directory configuration
 */
const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
const UPLOAD_SUBDIRS = {
  listings: 'listings',
  profiles: 'profiles',
};

/**
 * File upload result
 */
export interface FileUploadResult {
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  path: string;
}

/**
 * Validate file type
 */
export function validateFileType(mimeType: string, filename: string): boolean {
  const ext = path.extname(filename).toLowerCase();
  return ALLOWED_MIME_TYPES.includes(mimeType) && ALLOWED_EXTENSIONS.includes(ext);
}

/**
 * Validate file size
 */
export function validateFileSize(size: number, type: 'listing' | 'profile'): boolean {
  const limit = FILE_SIZE_LIMITS[type];
  return size <= limit;
}

/**
 * Generate unique filename
 */
export function generateFilename(originalName: string): string {
  const ext = path.extname(originalName).toLowerCase();
  const uuid = uuidv4();
  return `${uuid}${ext}`;
}

/**
 * Ensure upload directory exists
 */
export async function ensureUploadDir(subdir: string): Promise<string> {
  const dirPath = path.join(UPLOAD_DIR, subdir);
  try {
    await fs.mkdir(dirPath, { recursive: true });
    return dirPath;
  } catch (error) {
    console.error(`Failed to create upload directory: ${dirPath}`, error);
    throw new Error('Failed to create upload directory');
  }
}

/**
 * Save file to local storage
 */
export async function saveFileLocally(
  buffer: Buffer,
  originalName: string,
  subdir: 'listings' | 'profiles'
): Promise<FileUploadResult> {
  // Validate file type and size
  const mimeType = getMimeType(originalName);
  if (!validateFileType(mimeType, originalName)) {
    throw new Error('Invalid file type. Only JPEG, PNG, and WebP are allowed.');
  }

  if (!validateFileSize(buffer.length, subdir === 'listings' ? 'listing' : 'profile')) {
    const limit = subdir === 'listings' ? '5MB' : '2MB';
    throw new Error(`File size exceeds ${limit} limit`);
  }

  // Generate unique filename
  const filename = generateFilename(originalName);

  // Ensure upload directory exists
  const uploadDirPath = await ensureUploadDir(UPLOAD_SUBDIRS[subdir]);

  // Save file
  const filePath = path.join(uploadDirPath, filename);
  try {
    await fs.writeFile(filePath, buffer);
  } catch (error) {
    console.error(`Failed to save file: ${filePath}`, error);
    throw new Error('Failed to save file');
  }

  // Return file upload result
  const url = `/uploads/${UPLOAD_SUBDIRS[subdir]}/${filename}`;
  return {
    filename,
    originalName,
    mimeType,
    size: buffer.length,
    url,
    path: filePath,
  };
}

/**
 * Delete file from local storage
 */
export async function deleteFileLocally(filePath: string): Promise<void> {
  try {
    await fs.unlink(filePath);
  } catch (error) {
    console.error(`Failed to delete file: ${filePath}`, error);
    throw new Error('Failed to delete file');
  }
}

/**
 * Get MIME type from filename
 */
function getMimeType(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  const mimeTypes: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
  };
  return mimeTypes[ext] || 'application/octet-stream';
}

/**
 * Get file size limit for upload type
 */
export function getFileSizeLimit(type: 'listing' | 'profile'): number {
  return FILE_SIZE_LIMITS[type];
}

/**
 * Get allowed file types
 */
export function getAllowedFileTypes(): string[] {
  return ALLOWED_EXTENSIONS;
}

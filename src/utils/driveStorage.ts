/**
 * Google Drive Persistence & Real Cloud Sync Utility
 * Target Drive Account: azizyahuza@gmail.com
 * Dedicated Folder: PT AYAH Agro Nusantara
 */

export const GDRIVE_ACCOUNT = 'azizyahuza@gmail.com';
export const TARGET_DRIVE_FOLDER_NAME = 'PT AYAH Agro Nusantara';
export const TARGET_DRIVE_DB_FILENAME = 'PT_AYAH_Agro_Nusantara_Database.json';
export const TARGET_DRIVE_LOG_FILENAME = 'PT_AYAH_Agro_Nusantara_Transaction_Log.json';
export const GDRIVE_FOLDER = `/${TARGET_DRIVE_FOLDER_NAME}/`;
export const STORAGE_KEY = 'PINANGOPS_JAMBI_STORAGE_V2';

export interface StorageSnapshot {
  savedAt: string;
  driveAccount: string;
  driveFolder: string;
  version: string;
  data: any;
}

export interface DriveFolderInfo {
  id: string;
  name: string;
  webViewLink?: string;
}

export interface DriveFileInfo {
  id: string;
  name: string;
  modifiedTime?: string;
  size?: string;
  webViewLink?: string;
}

export const saveToPersistentStorage = (data: any): boolean => {
  try {
    const payload: StorageSnapshot = {
      savedAt: new Date().toISOString(),
      driveAccount: GDRIVE_ACCOUNT,
      driveFolder: GDRIVE_FOLDER,
      version: '2.0.0',
      data
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch (err) {
    console.error('Error saving to persistent storage:', err);
    return false;
  }
};

export const loadFromPersistentStorage = (): any | null => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    const parsed: StorageSnapshot = JSON.parse(stored);
    return parsed.data || null;
  } catch (err) {
    console.error('Error loading persistent storage:', err);
    return null;
  }
};

export const downloadDriveBackupJson = (data: any) => {
  const payload: StorageSnapshot = {
    savedAt: new Date().toISOString(),
    driveAccount: GDRIVE_ACCOUNT,
    driveFolder: GDRIVE_FOLDER,
    version: '2.0.0',
    data
  };

  const jsonStr = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `PT_AYAH_Agro_Nusantara_Backup_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// ---------------- REAL GOOGLE DRIVE API V3 HELPERS ----------------

const buildMultipartBody = (metadata: Record<string, any>, jsonContent: string, boundary: string) => {
  return (
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${jsonContent}\r\n` +
    `--${boundary}--`
  );
};

export const ensureCompanyDriveFolder = async (accessToken: string): Promise<DriveFolderInfo> => {
  const q = encodeURIComponent(
    `name='${TARGET_DRIVE_FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false`
  );
  const searchRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,webViewLink)&spaces=drive`,
    {
      headers: { Authorization: `Bearer ${accessToken}` }
    }
  );

  if (!searchRes.ok) {
    const errText = await searchRes.text();
    throw new Error(`Gagal memeriksa folder Google Drive (${searchRes.status}): ${errText}`);
  }

  const searchJson = await searchRes.json();
  if (searchJson.files && searchJson.files.length > 0) {
    return searchJson.files[0];
  }

  // Create dedicated folder "PT AYAH Agro Nusantara"
  const createRes = await fetch('https://www.googleapis.com/drive/v3/files?fields=id,name,webViewLink', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: TARGET_DRIVE_FOLDER_NAME,
      mimeType: 'application/vnd.google-apps.folder',
      description: 'Folder Data Operasional & Keuangan PT AYAH Agro Nusantara'
    })
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Gagal membuat folder "${TARGET_DRIVE_FOLDER_NAME}" (${createRes.status}): ${errText}`);
  }

  return await createRes.json();
};

export const listFilesInCompanyFolder = async (
  accessToken: string,
  folderId: string
): Promise<DriveFileInfo[]> => {
  const q = encodeURIComponent(`'${folderId}' in parents and trashed=false`);
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${q}&orderBy=modifiedTime desc&fields=files(id,name,modifiedTime,size,webViewLink)`,
    {
      headers: { Authorization: `Bearer ${accessToken}` }
    }
  );
  if (!res.ok) {
    throw new Error(`Gagal memuat daftar file dari Google Drive (${res.status}).`);
  }
  const json = await res.json();
  return json.files || [];
};

export const upsertDriveJsonFile = async (
  accessToken: string,
  folderId: string,
  fileName: string,
  payloadData: any
): Promise<DriveFileInfo> => {
  const q = encodeURIComponent(`'${folderId}' in parents and name='${fileName}' and trashed=false`);
  const searchRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name,modifiedTime,webViewLink)`,
    {
      headers: { Authorization: `Bearer ${accessToken}` }
    }
  );

  if (!searchRes.ok) {
    throw new Error(`Gagal mencari file ${fileName} di Google Drive (${searchRes.status}).`);
  }

  const searchJson = await searchRes.json();
  const existingFile: DriveFileInfo | undefined = searchJson.files?.[0];

  const boundary = `pt_ayah_boundary_${Date.now()}`;
  const jsonContent = JSON.stringify(payloadData, null, 2);

  if (existingFile) {
    const body = buildMultipartBody({ name: fileName }, jsonContent, boundary);
    const updateRes = await fetch(
      `https://www.googleapis.com/upload/drive/v3/files/${existingFile.id}?uploadType=multipart&fields=id,name,modifiedTime,size,webViewLink`,
      {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`
        },
        body
      }
    );
    if (!updateRes.ok) {
      const errText = await updateRes.text();
      throw new Error(`Gagal memperbarui file ${fileName} (${updateRes.status}): ${errText}`);
    }
    return await updateRes.json();
  }

  const body = buildMultipartBody(
    {
      name: fileName,
      parents: [folderId],
      mimeType: 'application/json'
    },
    jsonContent,
    boundary
  );
  const createRes = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,modifiedTime,size,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`
      },
      body
    }
  );
  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Gagal mengunggah file ${fileName} (${createRes.status}): ${errText}`);
  }
  return await createRes.json();
};

export const syncSnapshotToGoogleDrive = async (
  accessToken: string,
  data: any,
  userEmail?: string | null,
  cachedFolderId?: string | null
): Promise<{ folder: DriveFolderInfo; dbFile: DriveFileInfo; logFile: DriveFileInfo; files: DriveFileInfo[] }> => {
  const folder = cachedFolderId
    ? { id: cachedFolderId, name: TARGET_DRIVE_FOLDER_NAME }
    : await ensureCompanyDriveFolder(accessToken);

  const snapshot: StorageSnapshot = {
    savedAt: new Date().toISOString(),
    driveAccount: userEmail || GDRIVE_ACCOUNT,
    driveFolder: TARGET_DRIVE_FOLDER_NAME,
    version: '2.0.0',
    data
  };

  const txLogPayload = {
    folder: TARGET_DRIVE_FOLDER_NAME,
    updatedAt: new Date().toISOString(),
    updatedByDriveAccount: userEmail || GDRIVE_ACCOUNT,
    totalAuditRecords: Array.isArray(data?.auditLogs) ? data.auditLogs.length : 0,
    transactionsSummary: {
      purchasesCount: Array.isArray(data?.purchases) ? data.purchases.length : 0,
      salesCount: Array.isArray(data?.sales) ? data.sales.length : 0,
      cashAdvancesCount: Array.isArray(data?.cashAdvances) ? data.cashAdvances.length : 0,
      opexCount: Array.isArray(data?.opexTransactions) ? data.opexTransactions.length : 0,
      manualJournalsCount: Array.isArray(data?.manualJournals) ? data.manualJournals.length : 0,
      conditionReportsCount: Array.isArray(data?.conditionReports) ? data.conditionReports.length : 0,
      dailyPriceReportsCount: Array.isArray(data?.dailyPriceReports) ? data.dailyPriceReports.length : 0
    },
    auditLogs: data?.auditLogs || []
  };

  const dbFile = await upsertDriveJsonFile(accessToken, folder.id, TARGET_DRIVE_DB_FILENAME, snapshot);
  const logFile = await upsertDriveJsonFile(accessToken, folder.id, TARGET_DRIVE_LOG_FILENAME, txLogPayload);
  const files = await listFilesInCompanyFolder(accessToken, folder.id);

  return { folder, dbFile, logFile, files };
};

export const loadDatabaseFromGoogleDrive = async (
  accessToken: string
): Promise<{ folder: DriveFolderInfo; snapshot: StorageSnapshot } | null> => {
  const folder = await ensureCompanyDriveFolder(accessToken);
  const q = encodeURIComponent(
    `'${folder.id}' in parents and name='${TARGET_DRIVE_DB_FILENAME}' and trashed=false`
  );
  const searchRes = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)`,
    {
      headers: { Authorization: `Bearer ${accessToken}` }
    }
  );
  if (!searchRes.ok) {
    throw new Error(`Gagal mencari database di folder "${TARGET_DRIVE_FOLDER_NAME}".`);
  }
  const searchJson = await searchRes.json();
  const dbFile = searchJson.files?.[0];
  if (!dbFile) return null;

  const contentRes = await fetch(
    `https://www.googleapis.com/drive/v3/files/${dbFile.id}?alt=media`,
    {
      headers: { Authorization: `Bearer ${accessToken}` }
    }
  );
  if (!contentRes.ok) {
    throw new Error('Gagal mengunduh data dari Google Drive.');
  }
  const snapshot = await contentRes.json();
  return { folder, snapshot };
};

export const deleteFileFromGoogleDrive = async (
  accessToken: string,
  fileId: string
): Promise<void> => {
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  if (!res.ok) {
    throw new Error(`Gagal menghapus file dari Google Drive (${res.status}).`);
  }
};

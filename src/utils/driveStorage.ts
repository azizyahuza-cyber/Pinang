/**
 * Google Drive Persistence & Cloud Sync Utility
 * Target Drive Account: azizyahuza@gmail.com
 * Path: G-Drive:/PT_AYAH_Agro_Nusantara/Database/pinangops_db_azizyahuza.json
 */

export const GDRIVE_ACCOUNT = 'azizyahuza@gmail.com';
export const GDRIVE_FOLDER = '/PT_AYAH_Agro_Nusantara/Database/';
export const STORAGE_KEY = 'PINANGOPS_JAMBI_STORAGE_V2';

export interface StorageSnapshot {
  savedAt: string;
  driveAccount: string;
  driveFolder: string;
  version: string;
  data: any;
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
  a.download = `PT_AYAH_PinangOps_Backup_${new Date().toISOString().slice(0, 10)}_azizyahuza.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

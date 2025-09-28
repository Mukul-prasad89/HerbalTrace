import EXIF from 'exif-js';

interface ExifData {
  timestamp?: Date;
  location?: {
    lat: number;
    lon: number;
    heading?: number;
  };
  make?: string;
  model?: string;
  software?: string;
}

/**
 * Extracts EXIF data from an image file, including GPS coordinates and timestamp
 */
export async function extractExifData(file: File): Promise<ExifData> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    
    reader.onload = function(e) {
      if (!e.target?.result) {
        resolve({});
        return;
      }
      
      const exifData: ExifData = {};
      
      try {
        const img = document.createElement('img');
        img.src = e.target.result as string;
        
        img.onload = function() {
          EXIF.getData(img as any, function() {
            // Extract timestamp
            const dateTimeOriginal = EXIF.getTag(this, 'DateTimeOriginal');
            if (dateTimeOriginal) {
              // Format: YYYY:MM:DD HH:MM:SS
              const [date, time] = dateTimeOriginal.split(' ');
              const [year, month, day] = date.split(':');
              const [hour, minute, second] = time.split(':');
              exifData.timestamp = new Date(
                parseInt(year),
                parseInt(month) - 1,
                parseInt(day),
                parseInt(hour),
                parseInt(minute),
                parseInt(second)
              );
            }
            
            // Extract GPS data
            const latRef = EXIF.getTag(this, 'GPSLatitudeRef');
            const latArray = EXIF.getTag(this, 'GPSLatitude');
            const lonRef = EXIF.getTag(this, 'GPSLongitudeRef');
            const lonArray = EXIF.getTag(this, 'GPSLongitude');
            const headingRef = EXIF.getTag(this, 'GPSImgDirectionRef');
            const headingValue = EXIF.getTag(this, 'GPSImgDirection');
            
            if (latRef && latArray && lonRef && lonArray) {
              // Convert GPS coordinates from degrees, minutes, seconds to decimal
              const lat = convertDMSToDD(
                latArray[0], 
                latArray[1], 
                latArray[2], 
                latRef === 'S'
              );
              
              const lon = convertDMSToDD(
                lonArray[0], 
                lonArray[1], 
                lonArray[2], 
                lonRef === 'W'
              );
              
              let heading: number | undefined = undefined;
              if (headingValue) {
                heading = parseFloat(headingValue);
              }
              
              exifData.location = { lat, lon, heading };
            }
            
            // Extract device info
            exifData.make = EXIF.getTag(this, 'Make');
            exifData.model = EXIF.getTag(this, 'Model');
            exifData.software = EXIF.getTag(this, 'Software');
            
            resolve(exifData);
          });
        };
      } catch (error) {
        console.error('Error extracting EXIF data:', error);
        resolve({});
      }
    };
    
    reader.readAsDataURL(file);
  });
}

/**
 * Converts GPS coordinates from degrees, minutes, seconds format to decimal degrees
 */
function convertDMSToDD(degrees: number, minutes: number, seconds: number, isNegative: boolean): number {
  let dd = degrees + minutes / 60 + seconds / 3600;
  if (isNegative) dd = -dd;
  return dd;
}

/**
 * Computes SHA-256 hash of a file
 */
export async function computeFileHash(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = async function(e) {
      try {
        if (!e.target?.result) {
          reject(new Error('Failed to read file'));
          return;
        }
        
        const arrayBuffer = e.target.result as ArrayBuffer;
        const hashBuffer = await crypto.subtle.digest('SHA-256', arrayBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        
        resolve(hashHex);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = function() {
      reject(new Error('Error reading file'));
    };
    
    reader.readAsArrayBuffer(file);
  });
}

/**
 * Generates a shorter preview hash (first 8 characters of full hash)
 */
export function generatePreviewHash(fullHash: string): string {
  return fullHash.substring(0, 8);
}
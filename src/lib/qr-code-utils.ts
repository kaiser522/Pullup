import QRCode from 'qrcode';
import jsPDF from 'jspdf';

export interface QRCodeData {
  driverId: string;
  driverName: string;
  profileUrl: string;
}

export class QRCodeService {
  /**
   * Generate QR code data URL
   */
  static async generateQRCodeDataUrl(profileUrl: string): Promise<string> {
    try {
      const qrCodeDataUrl = await QRCode.toDataURL(profileUrl, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      return qrCodeDataUrl;
    } catch (error) {
      console.error('Error generating QR code:', error);
      throw new Error('Failed to generate QR code');
    }
  }

  /**
   * Generate QR code as PNG blob
   */
  static async generateQRCodePNG(profileUrl: string): Promise<Blob> {
    try {
      const canvas = await QRCode.toCanvas(profileUrl, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      
      return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to generate PNG blob'));
          }
        }, 'image/png');
      });
    } catch (error) {
      console.error('Error generating QR code PNG:', error);
      throw new Error('Failed to generate QR code PNG');
    }
  }

  /**
   * Generate QR code as PDF
   */
  static async generateQRCodePDF(
    profileUrl: string, 
    driverName: string,
    driverId: string
  ): Promise<Blob> {
    try {
      // Generate QR code data URL
      const qrCodeDataUrl = await this.generateQRCodeDataUrl(profileUrl);
      
      // Create PDF
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // Add title
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Pull-Up Driver QR Code', 105, 30, { align: 'center' });

      // Add driver info
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text(`Driver: ${driverName}`, 20, 50);
      pdf.text(`ID: ${driverId}`, 20, 60);

      // Add QR code
      const qrCodeSize = 80;
      const pageWidth = pdf.internal.pageSize.getWidth();
      const qrCodeX = (pageWidth - qrCodeSize) / 2;
      
      pdf.addImage(qrCodeDataUrl, 'PNG', qrCodeX, 80, qrCodeSize, qrCodeSize);

      // Add instructions
      pdf.setFontSize(10);
      pdf.text('Scan this QR code to view driver profile', 105, 180, { align: 'center' });
      pdf.text('Powered by Pull-Up', 105, 190, { align: 'center' });

      // Generate blob
      const pdfBlob = pdf.output('blob');
      return pdfBlob;
    } catch (error) {
      console.error('Error generating QR code PDF:', error);
      throw new Error('Failed to generate QR code PDF');
    }
  }

  /**
   * Download QR code as PNG
   */
  static async downloadQRCodePNG(profileUrl: string, filename: string = 'qr-code.png') {
    try {
      const blob = await this.generateQRCodePNG(profileUrl);
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading QR code PNG:', error);
      throw new Error('Failed to download QR code PNG');
    }
  }

  /**
   * Download QR code as PDF
   */
  static async downloadQRCodePDF(
    profileUrl: string, 
    driverName: string,
    driverId: string,
    filename: string = 'qr-code.pdf'
  ) {
    try {
      const blob = await this.generateQRCodePDF(profileUrl, driverName, driverId);
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading QR code PDF:', error);
      throw new Error('Failed to download QR code PDF');
    }
  }

  /**
   * Generate unique profile URL for driver
   */
  static generateProfileUrl(driverId: string, driverName: string): string {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    // Create slug from driver name:
    // 1. Convert to lowercase
    // 2. Replace non-alphanumeric characters with hyphens
    // 3. Collapse multiple consecutive hyphens into one
    // 4. Trim leading/trailing hyphens
    // 5. If slug is empty (all special chars), use 'driver' as fallback
    let slug = driverName
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    
    // Fallback if slug is empty after processing
    if (!slug) {
      slug = 'driver';
    }
    
    return `${baseUrl}/driver/${slug}-${driverId}`;
  }
}

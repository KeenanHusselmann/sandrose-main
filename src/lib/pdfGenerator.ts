import jsPDF from 'jspdf';
import { format } from 'date-fns';

interface BookingData {
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  checkIn: Date;
  checkOut: Date;
  guests: number;
  nights: number;
  room: {
    id: string;
    name: string;
    price: number;
    description: string;
  };
  total: number;
  specialRequests?: string;
}

export const generateBookingConfirmationPDF = (booking: BookingData, confirmationNumber: string) => {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.width;
  const pageHeight = pdf.internal.pageSize.height;
  
  // Colors
  const primaryColor = '#8B5A3C'; // Sand Rose brown
  const goldColor = '#D4AF37';
  const lightGray = '#F5F5F5';
  const darkGray = '#333333';
  
  // Header - Sand Rose Guesthouse Logo Area
  pdf.setFillColor(primaryColor);
  pdf.rect(0, 0, pageWidth, 45, 'F');
  
  // White background for logo area
  pdf.setFillColor(255, 255, 255);
  pdf.rect(15, 8, pageWidth - 30, 29, 'F');
  
  // Company Name
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(24);
  pdf.setTextColor(primaryColor);
  pdf.text('SAND ROSE', pageWidth / 2, 22, { align: 'center' });
  
  pdf.setFontSize(14);
  pdf.setTextColor(goldColor);
  pdf.text('L U X U R Y   G U E S T H O U S E', pageWidth / 2, 30, { align: 'center' });
  
  // Subtitle line
  pdf.setDrawColor(goldColor);
  pdf.setLineWidth(1);
  pdf.line(60, 32, pageWidth - 60, 32);
  
  // Document Title
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(20);
  pdf.setTextColor(darkGray);
  pdf.text('BOOKING CONFIRMATION', pageWidth / 2, 60, { align: 'center' });
  
  // Confirmation Number Box
  pdf.setFillColor(240, 240, 240);
  pdf.rect(15, 70, pageWidth - 30, 15, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12);
  pdf.setTextColor(primaryColor);
  pdf.text(`Confirmation Number: ${confirmationNumber}`, pageWidth / 2, 80, { align: 'center' });
  
  // Guest Information Section
  let yPosition = 100;
  
  // Section Header
  pdf.setFillColor(primaryColor);
  pdf.rect(15, yPosition, pageWidth - 30, 8, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12);
  pdf.setTextColor(255, 255, 255);
  pdf.text('GUEST INFORMATION', 20, yPosition + 6);
  
  yPosition += 15;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.setTextColor(darkGray);
  
  const guestInfo = [
    `Name: ${booking.firstName} ${booking.lastName}`,
    `Email: ${booking.email}`,
    `Phone: ${booking.phone}`,
    `Number of Guests: ${booking.guests}`
  ];
  
  guestInfo.forEach((info, index) => {
    pdf.text(info, 20, yPosition + (index * 6));
  });
  
  yPosition += 35;
  
  // Accommodation Details Section
  pdf.setFillColor(primaryColor);
  pdf.rect(15, yPosition, pageWidth - 30, 8, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12);
  pdf.setTextColor(255, 255, 255);
  pdf.text('ACCOMMODATION DETAILS', 20, yPosition + 6);
  
  yPosition += 15;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.setTextColor(darkGray);
  
  const accommodationInfo = [
    `Room Type: ${booking.room.name}`,
    `Check-in Date: ${format(booking.checkIn, 'PPPP')} (3:00 PM onwards)`,
    `Check-out Date: ${format(booking.checkOut, 'PPPP')} (11:00 AM)`,
    `Number of Nights: ${booking.nights}`,
    `Room Rate per Night: $${booking.room.price.toFixed(2)}`
  ];
  
  accommodationInfo.forEach((info, index) => {
    pdf.text(info, 20, yPosition + (index * 6));
  });
  
  yPosition += 40;
  
  // Special Requests Section (if any)
  if (booking.specialRequests) {
    pdf.setFillColor(primaryColor);
    pdf.rect(15, yPosition, pageWidth - 30, 8, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.setTextColor(255, 255, 255);
    pdf.text('SPECIAL REQUESTS', 20, yPosition + 6);
    
    yPosition += 15;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.setTextColor(darkGray);
    
    // Word wrap for special requests
    const splitRequests = pdf.splitTextToSize(booking.specialRequests, pageWidth - 40);
    pdf.text(splitRequests, 20, yPosition);
    yPosition += splitRequests.length * 5 + 10;
  }
  
  // Payment Summary Section
  pdf.setFillColor(lightGray);
  pdf.rect(15, yPosition, pageWidth - 30, 35, 'F');
  
  pdf.setFillColor(primaryColor);
  pdf.rect(15, yPosition, pageWidth - 30, 8, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12);
  pdf.setTextColor(255, 255, 255);
  pdf.text('PAYMENT SUMMARY', 20, yPosition + 6);
  
  yPosition += 15;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.setTextColor(darkGray);
  
  const subtotal = booking.room.price * booking.nights;
  const taxes = booking.total - subtotal;
  
  pdf.text(`Room charges (${booking.nights} nights × $${booking.room.price}):`, 20, yPosition);
  pdf.text(`$${subtotal.toFixed(2)}`, pageWidth - 35, yPosition, { align: 'right' });
  
  yPosition += 6;
  pdf.text('Taxes & fees:', 20, yPosition);
  pdf.text(`$${taxes.toFixed(2)}`, pageWidth - 35, yPosition, { align: 'right' });
  
  // Total line
  pdf.setDrawColor(primaryColor);
  pdf.setLineWidth(0.5);
  pdf.line(20, yPosition + 3, pageWidth - 20, yPosition + 3);
  
  yPosition += 8;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12);
  pdf.text('TOTAL AMOUNT:', 20, yPosition);
  pdf.text(`$${booking.total.toFixed(2)}`, pageWidth - 35, yPosition, { align: 'right' });
  
  // Add new page for Banking Details and Contact Information
  pdf.addPage();
  yPosition = 30;
  
  // Banking Details Section
  pdf.setFillColor(goldColor);
  pdf.rect(15, yPosition, pageWidth - 30, 8, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12);
  pdf.setTextColor(255, 255, 255);
  pdf.text('BANKING DETAILS FOR PAYMENT', 20, yPosition + 6);
  
  yPosition += 15;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.setTextColor(darkGray);
  
  const bankingDetails = [
    'Bank Name: First National Bank Namibia',
    'Account Holder: Sand Rose Guesthouse (Pty) Ltd',
    'Account Number: 1234567890',
    'Branch Code: 280172',
    'Swift Code: FIRNNANX',
    'Reference: Please use your confirmation number as reference'
  ];
  
  bankingDetails.forEach((detail, index) => {
    pdf.text(detail, 20, yPosition + (index * 5));
  });
  
  yPosition += 40;
  
  // Contact Information Section
  pdf.setFillColor(primaryColor);
  pdf.rect(15, yPosition, pageWidth - 30, 8, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(12);
  pdf.setTextColor(255, 255, 255);
  pdf.text('CONTACT INFORMATION', 20, yPosition + 6);
  
  yPosition += 15;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.setTextColor(darkGray);
  
  const contactInfo = [
    'Sand Rose Luxury Guesthouse',
    '123 Desert View Road, Windhoek, Namibia',
    'Phone: +264 61 123 4567',
    'Email: info@sandrose-guesthouse.com',
    'Website: www.sandrose-guesthouse.com'
  ];
  
  contactInfo.forEach((info, index) => {
    pdf.text(info, 20, yPosition + (index * 6));
  });
  
  // Footer
  const footerY = pageHeight - 20;
  pdf.setFontSize(8);
  pdf.setTextColor(100, 100, 100);
  pdf.text('Thank you for choosing Sand Rose Luxury Guesthouse. We look forward to hosting you!', pageWidth / 2, footerY, { align: 'center' });
  
  // Terms note
  pdf.setFontSize(7);
  pdf.text('This booking is subject to our terms and conditions. Full payment is required 48 hours before check-in.', pageWidth / 2, footerY + 5, { align: 'center' });
  
  return pdf;
};

export const downloadBookingPDF = (booking: BookingData, confirmationNumber: string) => {
  const pdf = generateBookingConfirmationPDF(booking, confirmationNumber);
  const fileName = `SandRose_Confirmation_${confirmationNumber}_${booking.firstName}_${booking.lastName}.pdf`;
  pdf.save(fileName);
};

export const shareBooking = async (booking: BookingData, confirmationNumber: string) => {
  const shareData = {
    title: 'Sand Rose Guesthouse - Booking Confirmation',
    text: `My booking at Sand Rose Luxury Guesthouse is confirmed! 
    
Confirmation #: ${confirmationNumber}
Room: ${booking.room.name}
Dates: ${format(booking.checkIn, 'MMM dd')} - ${format(booking.checkOut, 'MMM dd, yyyy')}
Guests: ${booking.guests}

Looking forward to this luxury experience in Windhoek, Namibia!`,
    url: window.location.href
  };

  try {
    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      await navigator.share(shareData);
    } else {
      // Fallback: copy to clipboard
      const shareText = `${shareData.title}

${shareData.text}

View details: ${shareData.url}`;
      
      await navigator.clipboard.writeText(shareText);
      return 'copied';
    }
  } catch (error) {
    console.error('Error sharing:', error);
    // Final fallback: copy to clipboard
    try {
      const shareText = `Sand Rose Guesthouse Booking Confirmation #${confirmationNumber}
      
Room: ${booking.room.name}
Dates: ${format(booking.checkIn, 'MMM dd')} - ${format(booking.checkOut, 'MMM dd, yyyy')}
Guests: ${booking.guests}
Total: $${booking.total.toFixed(2)}

Contact: +264 61 123 4567`;
      
      await navigator.clipboard.writeText(shareText);
      return 'copied';
    } catch (clipboardError) {
      console.error('Clipboard access failed:', clipboardError);
      return 'error';
    }
  }
};

// Local storage fallback for bookings when Supabase is not available
export interface BookingData {
  id: string;
  guest_name: string;
  email: string;
  phone?: string;
  check_in: string;
  check_out: string;
  room_id: string;
  room_name: string;
  guests: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  total_amount: number;
  special_requests?: string;
  booking_source: 'direct' | 'booking_com' | 'other';
  created_at: string;
  updated_at?: string;
}

const BOOKINGS_KEY = 'sandrose_bookings';

// Event system for real-time updates
class BookingEventEmitter {
  private listeners: { [key: string]: Function[] } = {};

  on(event: string, callback: Function) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  off(event: string, callback: Function) {
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
  }

  emit(event: string, data: any) {
    if (!this.listeners[event]) return;
    this.listeners[event].forEach(callback => callback(data));
  }
}

export const bookingEvents = new BookingEventEmitter();

export const localBookingService = {
  // Get all bookings
  getAllBookings: (): BookingData[] => {
    try {
      const bookings = localStorage.getItem(BOOKINGS_KEY);
      return bookings ? JSON.parse(bookings) : [];
    } catch (error) {
      console.error('Error getting bookings from localStorage:', error);
      return [];
    }
  },

  // Save booking
  saveBooking: (booking: Omit<BookingData, 'id' | 'created_at'>): BookingData => {
    try {
      const bookings = localBookingService.getAllBookings();
      const newBooking: BookingData = {
        ...booking,
        id: `booking_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      bookings.unshift(newBooking);
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));

      // Emit event for real-time updates
      bookingEvents.emit('booking_created', newBooking);

      return newBooking;
    } catch (error) {
      console.error('Error saving booking to localStorage:', error);
      throw new Error('Failed to save booking');
    }
  },

  // Update booking
  updateBooking: (id: string, updates: Partial<BookingData>): BookingData | null => {
    try {
      const bookings = localBookingService.getAllBookings();
      const index = bookings.findIndex(b => b.id === id);
      
      if (index === -1) {
        return null;
      }

      const updatedBooking = {
        ...bookings[index],
        ...updates,
        updated_at: new Date().toISOString()
      };

      bookings[index] = updatedBooking;
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));

      // Emit event for real-time updates
      bookingEvents.emit('booking_updated', updatedBooking);

      return updatedBooking;
    } catch (error) {
      console.error('Error updating booking in localStorage:', error);
      throw new Error('Failed to update booking');
    }
  },

  // Delete booking
  deleteBooking: (id: string): boolean => {
    try {
      const bookings = localBookingService.getAllBookings();
      const filteredBookings = bookings.filter(b => b.id !== id);
      
      if (filteredBookings.length === bookings.length) {
        return false; // Booking not found
      }

      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(filteredBookings));

      // Emit event for real-time updates
      bookingEvents.emit('booking_deleted', { id });

      return true;
    } catch (error) {
      console.error('Error deleting booking from localStorage:', error);
      throw new Error('Failed to delete booking');
    }
  },

  // Get booking by ID
  getBookingById: (id: string): BookingData | null => {
    const bookings = localBookingService.getAllBookings();
    return bookings.find(b => b.id === id) || null;
  },

  // Get bookings by date range
  getBookingsByDateRange: (startDate: string, endDate: string): BookingData[] => {
    const bookings = localBookingService.getAllBookings();
    return bookings.filter(b => 
      (b.check_in >= startDate && b.check_in <= endDate) ||
      (b.check_out >= startDate && b.check_out <= endDate) ||
      (b.check_in <= startDate && b.check_out >= endDate)
    );
  },

  // Get today's bookings
  getTodaysBookings: (): { checkIns: BookingData[]; checkOuts: BookingData[]; current: BookingData[] } => {
    const today = new Date().toISOString().split('T')[0];
    const bookings = localBookingService.getAllBookings();

    return {
      checkIns: bookings.filter(b => b.check_in === today && ['confirmed', 'pending'].includes(b.status)),
      checkOuts: bookings.filter(b => b.check_out === today && b.status === 'confirmed'),
      current: bookings.filter(b => 
        b.check_in <= today && 
        b.check_out > today && 
        b.status === 'confirmed'
      )
    };
  },

  // Clear all bookings (for testing)
  clearAllBookings: (): void => {
    localStorage.removeItem(BOOKINGS_KEY);
    bookingEvents.emit('bookings_cleared', {});
  }
};

// Initialize with some sample data if empty
if (localBookingService.getAllBookings().length === 0) {
  const today = new Date().toISOString().split('T')[0];
  const sampleBookings = [
    {
      guest_name: 'John Smith',
      email: 'john@email.com',
      phone: '+264 81 123 4567',
      check_in: today,
      check_out: '2025-09-11',
      room_id: 'desert-suite',
      room_name: 'Desert Suite',
      guests: 2,
      status: 'confirmed' as const,
      total_amount: 3600,
      special_requests: 'Late check-in requested',
      booking_source: 'direct' as const
    },
    {
      guest_name: 'Sarah Johnson',
      email: 'sarah@email.com',
      phone: '+264 81 987 6543',
      check_in: '2025-09-07',
      check_out: today,
      room_id: 'savanna-villa',
      room_name: 'Savanna Villa',
      guests: 4,
      status: 'confirmed' as const,
      total_amount: 9000,
      booking_source: 'booking_com' as const
    }
  ];

  sampleBookings.forEach(booking => {
    localBookingService.saveBooking(booking);
  });
}

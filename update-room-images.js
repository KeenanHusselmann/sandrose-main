import { supabase } from './src/integrations/supabase/client.js';

async function updateRoomImages() {
  try {
    // Update Desert Suite
    const { error: error1 } = await supabase
      .from('rooms')
      .update({ 
        images: ['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&h=600&fit=crop&crop=center']
      })
      .eq('name', 'Desert Suite');

    if (error1) {
      console.error('Error updating Desert Suite:', error1);
    } else {
      console.log('Updated Desert Suite images');
    }

    // Update Savanna Villa
    const { error: error2 } = await supabase
      .from('rooms')
      .update({ 
        images: ['https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&h=600&fit=crop&crop=center']
      })
      .eq('name', 'Savanna Villa');

    if (error2) {
      console.error('Error updating Savanna Villa:', error2);
    } else {
      console.log('Updated Savanna Villa images');
    }

    // Update Oasis Room
    const { error: error3 } = await supabase
      .from('rooms')
      .update({ 
        images: ['https://images.unsplash.com/photo-1574362848149-11496d93a7c7?w=800&h=600&fit=crop&crop=center']
      })
      .eq('name', 'Oasis Room');

    if (error3) {
      console.error('Error updating Oasis Room:', error3);
    } else {
      console.log('Updated Oasis Room images');
    }

    console.log('All room images updated successfully!');
  } catch (error) {
    console.error('Error updating room images:', error);
  }
}

updateRoomImages();

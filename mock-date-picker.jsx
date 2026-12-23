import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';

export default function DatePicker({ modal, open, date, mode = 'datetime', onConfirm, onCancel }) {
  const [tempDate, setTempDate] = useState(date || new Date());
  
  useEffect(() => {
    if (open) setTempDate(date || new Date());
  }, [open, date]);

  // Determine HTML5 input type
  const inputType = mode === 'date' ? 'date' : mode === 'time' ? 'time' : 'datetime-local';
  
  // Format JavaScript Date into HTML5 input format
  const formatForInput = (d) => {
     if (!d) return '';
     const local = new Date(d.getTime() - (d.getTimezoneOffset() * 60000)).toISOString();
     if (mode === 'date') return local.slice(0,10);
     if (mode === 'time') return local.slice(11,16);
     return local.slice(0,16);
  };

  const handleInput = (e) => {
     const val = e.target.value;
     if (!val) return;
     if (mode === 'time') {
       const [h, m] = val.split(':');
       const newD = new Date(tempDate);
       newD.setHours(parseInt(h), parseInt(m));
       setTempDate(newD);
     } else {
       setTempDate(new Date(val));
     }
  };

  const pickerHtml = (
    <input 
      type={inputType} 
      value={formatForInput(tempDate)} 
      onChange={handleInput}
      style={{ padding: '10px', fontSize: '16px', borderRadius: '8px', border: '1px solid #ccc', outline: 'none' }}
    />
  );

  // If not a modal, render inline
  if (!modal) {
     return <View style={{ padding: 10 }}>{pickerHtml}</View>;
  }

  // If modal but not open, render nothing
  if (!open) return null;

  return (
    <Modal transparent visible={open} onRequestClose={onCancel} animationType="fade">
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <View style={{ backgroundColor: 'white', padding: 24, borderRadius: 12, minWidth: 320, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10 }}>
          <Text style={{ marginBottom: 20, fontSize: 18, fontWeight: 'bold' }}>Select {mode.charAt(0).toUpperCase() + mode.slice(1)}</Text>
          
          {pickerHtml}
          
          <View style={{ flexDirection: 'row', marginTop: 30, width: '100%', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#EEEEEE', paddingTop: 10 }}>
            <TouchableOpacity onPress={onCancel} style={{ padding: 10, flex: 1, alignItems: 'center' }}>
              <Text style={{ color: '#FF4D4F', fontSize: 16, fontWeight: '600' }}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => onConfirm && onConfirm(tempDate)} style={{ padding: 10, flex: 1, alignItems: 'center' }}>
              <Text style={{ color: '#1B00A6', fontSize: 16, fontWeight: '600' }}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@persistent_notes';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState('');
  const [editingId, setEditingId] = useState(null);

  // READ: load saved notes once, when the app first mounts.
  // AsyncStorage only stores strings, so we JSON.parse() the result.
  useEffect(() => {
    const loadNotes = async () => {
      try {
        const json = await AsyncStorage.getItem(STORAGE_KEY);
        if (json !== null) {
          setNotes(JSON.parse(json));
        }
      } catch (error) {
        console.error('Failed to load notes:', error);
      }
    };
    loadNotes();
  }, []);

  // Keeps React state and AsyncStorage in sync after every change.
  // JSON.stringify() turns the array into a string for storage.
  const updateNotes = async (newNotes) => {
    setNotes(newNotes);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newNotes));
    } catch (error) {
      console.error('Failed to save notes:', error);
    }
  };

  // CREATE or UPDATE, depending on whether we are editing.
  const handleSubmit = async () => {
    const trimmed = text.trim();
    if (!trimmed) {
      Alert.alert('Empty note', 'Please type something first.');
      return;
    }

    if (editingId !== null) {
      // UPDATE
      const updated = notes.map((n) =>
        n.id === editingId ? { ...n, text: trimmed } : n
      );
      await updateNotes(updated);
      setEditingId(null);
    } else {
      // CREATE
      const newNote = { id: Date.now().toString(), text: trimmed };
      await updateNotes([...notes, newNote]);
    }
    setText('');
  };

  const handleEdit = (note) => {
    setEditingId(note.id);
    setText(note.text);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setText('');
  };

  // DELETE
  const handleDelete = async (id) => {
    const filtered = notes.filter((n) => n.id !== id);
    await updateNotes(filtered);
    if (editingId === id) handleCancelEdit();
  };

  const renderNote = ({ item }) => (
    <View style={styles.noteItem}>
      <Text style={styles.noteText}>{item.text}</Text>
      <TouchableOpacity
        style={[styles.actionButton, styles.editButton]}
        onPress={() => handleEdit(item)}
      >
        <Text style={styles.actionText}>Edit</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.actionButton, styles.deleteButton]}
        onPress={() => handleDelete(item.id)}
      >
        <Text style={styles.actionText}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Notes</Text>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Write a note..."
          value={text}
          onChangeText={setText}
          onSubmitEditing={handleSubmit}
        />
        <TouchableOpacity style={styles.addButton} onPress={handleSubmit}>
          <Text style={styles.buttonText}>
            {editingId !== null ? 'Save' : 'Add'}
          </Text>
        </TouchableOpacity>
        {editingId !== null && (
          <TouchableOpacity
            style={[styles.addButton, styles.cancelButton]}
            onPress={handleCancelEdit}
          >
            <Text style={styles.buttonText}>X</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No notes yet.</Text>}
        renderItem={renderNote}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6fa',
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2a44',
    marginBottom: 16,
  },
  inputRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d0d7e2',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  addButton: {
    backgroundColor: '#3b6ef5',
    borderRadius: 8,
    paddingHorizontal: 16,
    marginLeft: 8,
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#8a94a6',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  list: {
    paddingBottom: 40,
  },
  empty: {
    textAlign: 'center',
    color: '#8a94a6',
    marginTop: 40,
    fontSize: 16,
  },
  noteItem: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  noteText: {
    flex: 1,
    fontSize: 16,
    color: '#1f2a44',
  },
  actionButton: {
    marginLeft: 10,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  editButton: {
    backgroundColor: '#f5a623',
  },
  deleteButton: {
    backgroundColor: '#e5484d',
  },
  actionText: {
    color: '#fff',
    fontWeight: '600',
  },
});

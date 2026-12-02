
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert
} from 'react-native';

import NoteItem from './NoteItem';
import styles from './styles';
import { loadTasks, saveTasks } from './StorageService';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [taskInput, setTaskInput] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // READ: Load saved tasks when app starts
  useEffect(() => {
    const getTasks = async () => {
      try {
        const savedTasks = await loadTasks();
        setTasks(savedTasks);
      } catch (error) {
        Alert.alert('Error', 'Unable to load saved tasks.');
      } finally {
        setIsLoading(false);
      }
    };

    getTasks();
  }, []);

  // CREATE and UPDATE: Add or edit a task
  const addOrUpdateTask = async () => {
    if (taskInput.trim() === '') {
      Alert.alert('Error', 'Please enter a task.');
      return;
    }

    let updatedTasks;

    if (editingId !== null) {
      updatedTasks = tasks.map(task =>
        task.id === editingId
          ? { ...task, title: taskInput.trim() }
          : task
      );
    } else {
      const newTask = {
        id: Date.now().toString(),
        title: taskInput.trim()
      };

      updatedTasks = [...tasks, newTask];
    }

    await saveTasks(updatedTasks);
    setTasks(updatedTasks);
    setTaskInput('');
    setEditingId(null);
  };

  // UPDATE: Select task for editing
  const editTask = (task) => {
    setTaskInput(task.title);
    setEditingId(task.id);
  };

  // DELETE: Remove a task
  const deleteTask = (id) => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const updatedTasks = tasks.filter(
              task => task.id !== id
            );

            await saveTasks(updatedTasks);
            setTasks(updatedTasks);
          }
        }
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text>Loading saved tasks...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My To-Do List</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter your task..."
        value={taskInput}
        onChangeText={setTaskInput}
      />

      <TouchableOpacity
        style={styles.addButton}
        onPress={addOrUpdateTask}
      >
        <Text style={styles.buttonText}>
          {editingId !== null ? 'Update Task' : 'Add Task'}
        </Text>
      </TouchableOpacity>

      <Text style={styles.subtitle}>
        My Tasks ({tasks.length})
      </Text>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <NoteItem
            item={item}
            onEdit={editTask}
            onDelete={deleteTask}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No tasks yet. Add your first task!
          </Text>
        }
      />
    </View>
  );
}


import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'my_tasks';

// Save tasks
export const saveTasks = async (tasks) => {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(tasks)
    );
  } catch (error) {
    console.log('Error saving tasks:', error);
  }
};

// Load tasks
export const loadTasks = async () => {
  try {
    const savedTasks = await AsyncStorage.getItem(STORAGE_KEY);

    return savedTasks !== null
      ? JSON.parse(savedTasks)
      : [];
  } catch (error) {
    console.log('Error loading tasks:', error);
    return [];
  }
};

import React, { useState, useEffect, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  StatusBar,
  SafeAreaView,
  Modal,
  ScrollView,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Animated,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');
const isSmallScreen = width < 380;
const isTablet = width >= 768;

// WCAG-compliant category colors for dark mode
const categories = [
  { name: 'Study', icon: '📚', color: '#5BA3F5' },
  { name: 'Training', icon: '💪', color: '#FF6B7A' },
  { name: 'Work', icon: '💼', color: '#4ACF7C' },
  { name: 'Habit', icon: '⭐', color: '#FFB84D' },
  { name: 'Health', icon: '🏥', color: '#B794F6' },
  { name: 'Personal', icon: '👤', color: '#63B3ED' },
  { name: 'Finance', icon: '💰', color: '#48BB78' },
  { name: 'Other', icon: '📌', color: '#A0AEC0' },
];

export default function TasksScreen() {
  const [tasks, setTasks] = useState([]);
  const [input, setInput] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Study');
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [filterCategory, setFilterCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [editingTask, setEditingTask] = useState(null);
  const [editInput, setEditInput] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  
  const scaleAnim = useState(new Animated.Value(1))[0];

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    saveTasks();
  }, [tasks]);

  const loadTasks = async () => {
    try {
      const savedTasks = await AsyncStorage.getItem('tasks');
      if (savedTasks) {
        setTasks(JSON.parse(savedTasks));
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
      Alert.alert('Error', 'Failed to load tasks');
    }
  };

  const saveTasks = async () => {
    try {
      await AsyncStorage.setItem('tasks', JSON.stringify(tasks));
    } catch (error) {
      console.error('Error saving tasks:', error);
      Alert.alert('Error', 'Failed to save tasks');
    }
  };

  const addTask = () => {
    if (input.trim()) {
      const newTask = {
        id: Date.now().toString(),
        text: input.trim(),
        category: selectedCategory,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setTasks([newTask, ...tasks]);
      setInput('');
      setShowAddModal(false);
      
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 0.95,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 3,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Alert.alert('Required', 'Please enter a task description');
    }
  };

  const toggleTask = (id) => {
    setTasks(
      tasks.map((task) =>
        task.id === id 
          ? { 
              ...task, 
              completed: !task.completed, 
              completedAt: !task.completed ? new Date().toISOString() : null 
            }
          : task
      )
    );
  };

  const deleteTask = (id) => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setTasks(tasks.filter((task) => task.id !== id));
          },
        },
      ]
    );
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setEditInput(task.text);
    setShowEditModal(true);
  };

  const saveEdit = () => {
    if (editInput.trim() && editingTask) {
      setTasks(
        tasks.map((task) =>
          task.id === editingTask.id
            ? { 
                ...task, 
                text: editInput.trim(), 
                updatedAt: new Date().toISOString() 
              }
            : task
        )
      );
      setShowEditModal(false);
      setEditingTask(null);
      setEditInput('');
    } else {
      Alert.alert('Required', 'Please enter a task description');
    }
  };

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    loadTasks().finally(() => {
      setTimeout(() => setRefreshing(false), 800);
    });
  }, []);

  const getCategoryIcon = (categoryName) => {
    return categories.find((c) => c.name === categoryName)?.icon || '📌';
  };

  const getCategoryColor = (categoryName) => {
    return categories.find((c) => c.name === categoryName)?.color || '#A0AEC0';
  };

  const processedTasks = useMemo(() => {
    let filtered = tasks;
    
    if (filterCategory !== 'All') {
      filtered = filtered.filter((task) => task.category === filterCategory);
    }
    
    if (searchQuery.trim()) {
      filtered = filtered.filter((task) =>
        task.text.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'category':
          return a.category.localeCompare(b.category);
        case 'completed':
          return (a.completed === b.completed) ? 0 : a.completed ? 1 : -1;
        case 'recent':
        default:
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });
    
    return filtered;
  }, [tasks, filterCategory, searchQuery, sortBy]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    return { total, completed, pending, completionRate };
  }, [tasks]);

  const TaskItem = React.memo(({ item, onToggle, onEdit, onDelete }) => {
    const fadeAnim = useState(new Animated.Value(1))[0];

    const handleDelete = () => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start(() => {
        onDelete(item.id);
      });
    };

    return (
      <Animated.View
        style={[
          styles.taskItem,
          {
            borderLeftColor: getCategoryColor(item.category),
            opacity: fadeAnim,
          },
        ]}
      >
        <TouchableOpacity 
          onPress={() => onToggle(item.id)} 
          onLongPress={() => onEdit(item)}
          style={styles.taskContent}
          activeOpacity={0.7}
          accessibilityLabel={`Task: ${item.text}. ${item.completed ? 'Completed' : 'Not completed'}`}
          accessibilityRole="button"
        >
          <View style={styles.taskHeader}>
            <View style={[styles.checkBox, item.completed && styles.checkBoxCompleted]}>
              {item.completed && (
                <Ionicons name="checkmark" size={18} color="#FFFFFF" />
              )}
            </View>
            <Text style={styles.categoryIcon}>{getCategoryIcon(item.category)}</Text>
            <Text style={[styles.categoryLabel, { color: getCategoryColor(item.category) }]}>
              {item.category}
            </Text>
          </View>
          <Text 
            style={[styles.taskText, item.completed && styles.completedText]}
            allowFontScaling={true}
          >
            {item.text}
          </Text>
          <Text style={styles.timestamp}>
            {new Date(item.createdAt).toLocaleString()}
          </Text>
        </TouchableOpacity>
        <View style={styles.taskActions}>
          <TouchableOpacity 
            onPress={() => onEdit(item)} 
            style={styles.editBtn}
            accessibilityLabel="Edit task"
            accessibilityRole="button"
          >
            <Ionicons name="pencil-outline" size={18} color="#5BA3F5" />
          </TouchableOpacity>
          <TouchableOpacity 
            onPress={handleDelete} 
            style={styles.deleteBtn}
            accessibilityLabel="Delete task"
            accessibilityRole="button"
          >
            <Ionicons name="trash-outline" size={18} color="#FF6B7A" />
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  });

  const renderTask = ({ item }) => (
    <TaskItem 
      item={item}
      onToggle={toggleTask}
      onEdit={openEditModal}
      onDelete={deleteTask}
    />
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#16213E" />
      
      <KeyboardAvoidingView 
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.title} allowFontScaling={true}>Tasks</Text>
              <Text style={styles.subtitle} allowFontScaling={true}>
                {new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  month: 'short', 
                  day: 'numeric' 
                })}
              </Text>
            </View>
            <View style={styles.quickStats}>
              <View style={styles.statBadge}>
                <Text style={styles.statValue}>{stats.completed}</Text>
                <Text style={styles.statLabel}>Done</Text>
              </View>
              <View style={styles.statBadge}>
                <Text style={styles.statValue}>{stats.pending}</Text>
                <Text style={styles.statLabel}>Todo</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color="#708090" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search tasks..."
            placeholderTextColor="#708090"
            value={searchQuery}
            onChangeText={setSearchQuery}
            allowFontScaling={true}
            accessibilityLabel="Search tasks input"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity 
              onPress={() => setSearchQuery('')}
              accessibilityLabel="Clear search"
            >
              <Ionicons name="close-circle" size={20} color="#708090" />
            </TouchableOpacity>
          )}
        </View>

        {/* Category Filter */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          style={styles.filterContainer}
          contentContainerStyle={styles.filterContentContainer}
        >
          <TouchableOpacity
            style={[
              styles.filterChip,
              filterCategory === 'All' && styles.filterChipActive
            ]}
            onPress={() => setFilterCategory('All')}
            accessibilityLabel={`Filter: All tasks, ${tasks.length} items`}
            accessibilityRole="button"
          >
            <Text style={[styles.filterChipText, filterCategory === 'All' && styles.filterChipTextActive]}>
              All ({tasks.length})
            </Text>
          </TouchableOpacity>
          {categories.map((cat) => {
            const count = tasks.filter(t => t.category === cat.name).length;
            return (
              <TouchableOpacity
                key={cat.name}
                style={[
                  styles.filterChip,
                  filterCategory === cat.name && [
                    styles.filterChipActive,
                    { backgroundColor: cat.color }
                  ],
                ]}
                onPress={() => setFilterCategory(cat.name)}
                accessibilityLabel={`Filter: ${cat.name}, ${count} items`}
                accessibilityRole="button"
              >
                <Text style={[styles.filterChipText, filterCategory === cat.name && styles.filterChipTextActive]}>
                  {cat.icon} {cat.name} {count > 0 && `(${count})`}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Tasks List */}
        <FlatList
          data={processedTasks}
          renderItem={renderTask}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#4ACF7C"
              colors={['#4ACF7C']}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="clipboard-outline" size={80} color="#1E2A47" />
              <Text style={styles.emptyText} allowFontScaling={true}>
                {searchQuery 
                  ? 'No tasks found'
                  : filterCategory === 'All'
                  ? 'No tasks yet'
                  : `No ${filterCategory} tasks`}
              </Text>
              <Text style={styles.emptySubtext} allowFontScaling={true}>
                {searchQuery 
                  ? 'Try a different search term'
                  : 'Tap + to add your first task'}
              </Text>
            </View>
          }
        />

        {/* Floating Add Button */}
        <TouchableOpacity 
          style={styles.fab}
          onPress={() => setShowAddModal(true)}
          activeOpacity={0.8}
          accessibilityLabel="Add new task"
          accessibilityRole="button"
        >
          <Ionicons name="add" size={32} color="#FFFFFF" />
        </TouchableOpacity>
      </KeyboardAvoidingView>

      {/* Add Task Modal */}
      <Modal
        visible={showAddModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.modalKeyboard}
          >
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle} allowFontScaling={true}>Add New Task</Text>
                <TouchableOpacity 
                  onPress={() => setShowAddModal(false)}
                  accessibilityLabel="Close modal"
                >
                  <Ionicons name="close" size={28} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
              
              <View style={styles.modalBody}>
                <Text style={styles.inputLabel} allowFontScaling={true}>Category</Text>
                <TouchableOpacity
                  style={[
                    styles.categorySelector,
                    { backgroundColor: getCategoryColor(selectedCategory) }
                  ]}
                  onPress={() => setShowCategoryModal(true)}
                  accessibilityLabel={`Selected category: ${selectedCategory}`}
                >
                  <Text style={styles.categorySelectorIcon}>{getCategoryIcon(selectedCategory)}</Text>
                  <Text style={styles.categorySelectorText}>{selectedCategory}</Text>
                  <Ionicons name="chevron-down" size={20} color="#FFFFFF" />
                </TouchableOpacity>

                <Text style={styles.inputLabel} allowFontScaling={true}>Task Description</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="What do you need to do?"
                  placeholderTextColor="#708090"
                  value={input}
                  onChangeText={setInput}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  allowFontScaling={true}
                  autoFocus
                  accessibilityLabel="Task description input"
                />

                <TouchableOpacity 
                  style={[styles.modalButton, !input.trim() && styles.modalButtonDisabled]} 
                  onPress={addTask}
                  disabled={!input.trim()}
                  accessibilityLabel="Add task button"
                  accessibilityRole="button"
                >
                  <Text style={styles.modalButtonText} allowFontScaling={true}>Add Task</Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* Edit Task Modal */}
      <Modal
        visible={showEditModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowEditModal(false)}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.modalKeyboard}
          >
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle} allowFontScaling={true}>Edit Task</Text>
                <TouchableOpacity 
                  onPress={() => setShowEditModal(false)}
                  accessibilityLabel="Close modal"
                >
                  <Ionicons name="close" size={28} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
              
              <View style={styles.modalBody}>
                <Text style={styles.inputLabel} allowFontScaling={true}>Task Description</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="Update your task..."
                  placeholderTextColor="#708090"
                  value={editInput}
                  onChangeText={setEditInput}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                  allowFontScaling={true}
                  autoFocus
                  accessibilityLabel="Edit task input"
                />

                <View style={styles.modalActions}>
                  <TouchableOpacity 
                    style={[styles.modalButton, styles.modalButtonSecondary]} 
                    onPress={() => setShowEditModal(false)}
                    accessibilityLabel="Cancel edit"
                  >
                    <Text style={[styles.modalButtonText, styles.modalButtonTextSecondary]} allowFontScaling={true}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.modalButton, { flex: 1 }]} 
                    onPress={saveEdit}
                    accessibilityLabel="Save changes"
                  >
                    <Text style={styles.modalButtonText} allowFontScaling={true}>Save Changes</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* Category Selection Modal */}
      <Modal
        visible={showCategoryModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.categoryModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle} allowFontScaling={true}>Select Category</Text>
              <TouchableOpacity 
                onPress={() => setShowCategoryModal(false)}
                accessibilityLabel="Close category selection"
              >
                <Ionicons name="close" size={28} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.categoryList}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat.name}
                  style={[
                    styles.categoryOption,
                    selectedCategory === cat.name && styles.categoryOptionSelected
                  ]}
                  onPress={() => {
                    setSelectedCategory(cat.name);
                    setShowCategoryModal(false);
                  }}
                  accessibilityLabel={`Select ${cat.name} category`}
                  accessibilityRole="button"
                >
                  <View style={[styles.categoryColorDot, { backgroundColor: cat.color }]} />
                  <Text style={styles.categoryOptionIcon}>{cat.icon}</Text>
                  <Text style={styles.categoryOptionText} allowFontScaling={true}>{cat.name}</Text>
                  {selectedCategory === cat.name && (
                    <Ionicons name="checkmark-circle" size={24} color="#4ACF7C" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A', // deeper dark blue
  },
  keyboardAvoid: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 20,
    backgroundColor: '#1E293B',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    fontSize: 34,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: '500',
  },
  quickStats: {
    flexDirection: 'row',
    gap: 12,
  },
  statBadge: {
    backgroundColor: '#334155',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 14,
    alignItems: 'center',
    minWidth: 70,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#10B981',
  },
  statLabel: {
    fontSize: 12,
    color: '#CBD5E1',
    marginTop: 2,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 14,
    marginBottom: 20,
    paddingHorizontal: 16,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    height: 48,
    borderWidth: 1,
    borderColor: '#2D3A58',
  },
  searchIcon: { marginRight: 10 },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
  },
  filterContainer: { marginBottom: 16, paddingLeft: 20 },
  filterContentContainer: { paddingRight: 20, gap: 8 },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#1E293B',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  filterChipActive: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  filterChipText: {
    color: '#CBD5E1',
    fontSize: 13,
    fontWeight: '600',
  },
  filterChipTextActive: { color: '#FFFFFF' },
  list: { paddingHorizontal: 20, paddingBottom: 120 },
  taskItem: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    marginBottom: 14,
    overflow: 'hidden',
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  taskContent: { padding: 16 },
  taskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 10,
  },
  checkBox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#64748B',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkBoxCompleted: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  categoryIcon: { fontSize: 20 },
  categoryLabel: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  taskText: {
    fontSize: 16,
    color: '#F8FAFC',
    marginBottom: 8,
    lineHeight: 22,
  },
  completedText: {
    color: '#64748B',
    textDecorationLine: 'line-through',
  },
  timestamp: { fontSize: 12, color: '#94A3B8' },
  taskActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#2A3A52',
  },
  editBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#2A3A52',
  },
  deleteBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 10,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  emptyText: {
    fontSize: 18,
    color: '#94A3B8',
    marginTop: 16,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  modalKeyboard: { justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: '#1E293B',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '90%',
  },
  categoryModalContent: {
    backgroundColor: '#1E293B',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    maxHeight: '75%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalBody: { paddingHorizontal: 24, paddingVertical: 24 },
  inputLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#94A3B8',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  categorySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 24,
    gap: 12,
  },
  categorySelectorIcon: { fontSize: 24 },
  categorySelectorText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  modalInput: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#FFFFFF',
    fontSize: 15,
    marginBottom: 24,
    minHeight: 100,
    borderWidth: 1.5,
    borderColor: '#334155',
  },
  modalButton: {
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonDisabled: { backgroundColor: '#475569', opacity: 0.5 },
  modalButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  modalActions: { flexDirection: 'row', gap: 12 },
  modalButtonSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#475569',
    flex: 1,
  },
  modalButtonTextSecondary: { color: '#94A3B8' },
  categoryList: { paddingHorizontal: 24, paddingVertical: 16 },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 8,
    borderRadius: 14,
    backgroundColor: '#0F172A',
    gap: 12,
  },
  categoryOptionSelected: {
    backgroundColor: '#1E293B',
    borderWidth: 2,
    borderColor: '#10B981',
  },
  categoryColorDot: { width: 12, height: 12, borderRadius: 6 },
  categoryOptionIcon: { fontSize: 24 },
  categoryOptionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
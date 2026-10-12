import React, { useState, useEffect, useMemo, useCallback } from 'react';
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
const { user, signOut } = useAuth();
const { width } = Dimensions.get('window');
const isSmallScreen = width < 380;
const isTablet = width >= 768;

console.log('🚀 App initialized - Screen dimensions:', { width, isSmallScreen, isTablet });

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

console.log('📋 Categories loaded:', categories.map(c => c.name));

// Sort options
const sortOptions = [
  { value: 'recent', label: 'Most Recent' },
  { value: 'category', label: 'Category' },
  { value: 'completed', label: 'Completion Status' },
];

export default function TasksScreen() {
  console.log('🎯 TasksScreen component rendered');
  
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
  const [showSortModal, setShowSortModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  
  const scaleAnim = useState(new Animated.Value(1))[0];

  // Log state changes
  useEffect(() => {
    console.log('🔄 Tasks state updated - Total tasks:', tasks.length);
    console.log('   Completed:', tasks.filter(t => t.completed).length);
    console.log('   Pending:', tasks.filter(t => !t.completed).length);
  }, [tasks]);

  useEffect(() => {
    console.log('🔍 Filter/Search state updated:', { filterCategory, searchQuery, sortBy });
  }, [filterCategory, searchQuery, sortBy]);

  useEffect(() => {
    console.log('📱 Modal states updated:', { 
      showAddModal, 
      showEditModal, 
      showCategoryModal, 
      showSortModal,
      showDeleteModal
    });
  }, [showAddModal, showEditModal, showCategoryModal, showSortModal, showDeleteModal]);

  useEffect(() => {
    console.log('📥 Loading tasks from storage...');
    loadTasks();
  }, []);

  useEffect(() => {
    console.log('💾 Auto-saving tasks to storage...');
    saveTasks();
  }, [tasks]);

  const loadTasks = async () => {
    console.log('🔄 loadTasks() called');
    try {
      const savedTasks = await AsyncStorage.getItem('tasks');
      console.log('📦 Retrieved from storage:', savedTasks ? JSON.parse(savedTasks).length + ' tasks' : 'No tasks');
      
      if (savedTasks) {
        const parsedTasks = JSON.parse(savedTasks);
        console.log('✅ Tasks loaded successfully:', parsedTasks.length);
        setTasks(parsedTasks);
      } else {
        console.log('ℹ️ No saved tasks found');
      }
    } catch (error) {
      console.error('❌ Error loading tasks:', error);
      Alert.alert('Error', 'Failed to load tasks');
    }
  };

  const saveTasks = async () => {
    console.log('💿 saveTasks() called');
    try {
      await AsyncStorage.setItem('tasks', JSON.stringify(tasks));
      console.log('✅ Tasks saved successfully:', tasks.length + ' tasks');
    } catch (error) {
      console.error('❌ Error saving tasks:', error);
      Alert.alert('Error', 'Failed to save tasks');
    }
  };

  const addTask = () => {
    console.log('➕ addTask() called with input:', input);
    
    if (input.trim()) {
      const newTask = {
        id: Date.now().toString(),
        text: input.trim(),
        category: selectedCategory,
        completed: false,
        createdAt: new Date().toISOString(),
      };
      
      console.log('🆕 New task created:', newTask);
      
      setTasks([newTask, ...tasks]);
      setInput('');
      setShowAddModal(false);
      
      console.log('✅ Task added successfully');
      
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 0.95,
          duration: 100,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 3,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]).start(() => {
        console.log('🎉 Add task animation completed');
      });
    } else {
      console.warn('⚠️ Attempted to add empty task');
      Alert.alert('Required', 'Please enter a task description');
    }
  };

  const toggleTask = useCallback((id) => {
    console.log('🔄 toggleTask() called for ID:', id);
    
    const taskToToggle = tasks.find(task => task.id === id);
    console.log('📝 Task before toggle:', taskToToggle);
    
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
    
    console.log('✅ Task toggled - New status:', !taskToToggle.completed);
  }, [tasks]);

  const deleteTask = useCallback((id) => {
    console.log('🗑️ deleteTask() called for ID:', id);
    
    const task = tasks.find(task => task.id === id);
    console.log('📝 Task to delete:', task);
    
    setTaskToDelete({ id, task });
    setShowDeleteModal(true);
  }, [tasks]);

  const confirmDelete = () => {
    if (taskToDelete) {
      console.log('✅ User confirmed deletion for:', taskToDelete.task.text);
      setTasks(tasks.filter((task) => task.id !== taskToDelete.id));
      setShowDeleteModal(false);
      setTaskToDelete(null);
      console.log('✅ Task deleted successfully');
    }
  };

  const cancelDelete = () => {
    console.log('❌ User cancelled deletion');
    setShowDeleteModal(false);
    setTaskToDelete(null);
  };

  const openEditModal = useCallback((task) => {
    console.log('✏️ openEditModal() called for task:', task);
    setEditingTask(task);
    setEditInput(task.text);
    setShowEditModal(true);
    console.log('📝 Edit modal opened with task:', task.text);
  }, []);

  const saveEdit = () => {
    console.log('💾 saveEdit() called with input:', editInput);
    
    if (editInput.trim() && editingTask) {
      console.log('📝 Original task:', editingTask);
      console.log('📝 Updated text:', editInput.trim());
      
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
      
      console.log('✅ Task edited successfully');
    } else {
      console.warn('⚠️ Attempted to save empty edit');
      Alert.alert('Required', 'Please enter a task description');
    }
  };

  const onRefresh = React.useCallback(() => {
    console.log('🔄 onRefresh() called - Pull to refresh');
    setRefreshing(true);
    loadTasks().finally(() => {
      setTimeout(() => {
        setRefreshing(false);
        console.log('✅ Refresh completed');
      }, 800);
    });
  }, []);

  const getCategoryIcon = useCallback((categoryName) => {
    const icon = categories.find((c) => c.name === categoryName)?.icon || '📌';
    console.log(`🎯 getCategoryIcon(${categoryName}) returned:`, icon);
    return icon;
  }, []);

  const getCategoryColor = useCallback((categoryName) => {
    const color = categories.find((c) => c.name === categoryName)?.color || '#A0AEC0';
    console.log(`🎨 getCategoryColor(${categoryName}) returned:`, color);
    return color;
  }, []);

  const processedTasks = useMemo(() => {
    console.log('🔧 Processing tasks with filters:', { filterCategory, searchQuery, sortBy });
    
    let filtered = tasks;
    console.log('📊 Initial tasks count:', filtered.length);
    
    if (filterCategory !== 'All') {
      filtered = filtered.filter((task) => task.category === filterCategory);
      console.log(`📁 After category filter (${filterCategory}):`, filtered.length);
    }
    
    if (searchQuery.trim()) {
      filtered = filtered.filter((task) =>
        task.text.toLowerCase().includes(searchQuery.toLowerCase())
      );
      console.log(`🔍 After search filter ("${searchQuery}"):`, filtered.length);
    }
    
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'category':
          console.log('📂 Sorting by category');
          return a.category.localeCompare(b.category);
        case 'completed':
          console.log('✅ Sorting by completion status');
          return (a.completed === b.completed) ? 0 : a.completed ? 1 : -1;
        case 'recent':
        default:
          console.log('🕒 Sorting by most recent');
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });
    
    console.log('🎯 Final processed tasks count:', filtered.length);
    return filtered;
  }, [tasks, filterCategory, searchQuery, sortBy]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    const statsData = { total, completed, pending, completionRate };
    console.log('📈 Stats calculated:', statsData);
    
    return statsData;
  }, [tasks]);

  const TaskItem = React.memo(({ item, onToggle, onEdit, onDelete }) => {
    console.log(`🔄 TaskItem rendered for: "${item.text}" (ID: ${item.id})`);
    
    const fadeAnim = useState(new Animated.Value(1))[0];

    const handleDelete = () => {
      console.log(`🗑️ handleDelete() called for task: "${item.text}"`);
      onDelete(item.id); // This will trigger the delete confirmation modal
    };

    const handleToggle = () => {
      console.log(`🔘 Toggle task: "${item.text}" - Current status: ${item.completed}`);
      onToggle(item.id);
    };

    const handleEdit = () => {
      console.log(`✏️ Edit task: "${item.text}"`);
      onEdit(item);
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
          onPress={handleToggle} 
          onLongPress={handleEdit}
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
            onPress={handleEdit} 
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

  const renderTask = useCallback(({ item }) => {
    console.log(`📋 Rendering task item: "${item.text}"`);
    return (
      <TaskItem 
        item={item}
        onToggle={toggleTask}
        onEdit={openEditModal}
        onDelete={deleteTask}
      />
    );
  }, [toggleTask, openEditModal, deleteTask]);

  const clearAllFilters = () => {
    console.log('🧹 clearAllFilters() called');
    console.log('📊 Before clear:', { filterCategory, searchQuery, sortBy });
    setFilterCategory('All');
    setSearchQuery('');
    setSortBy('recent');
    console.log('📊 After clear:', { filterCategory: 'All', searchQuery: '', sortBy: 'recent' });
  };

  console.log('🎨 Rendering main component...');
  console.log('📊 Current state:', {
    tasksCount: tasks.length,
    processedTasksCount: processedTasks.length,
    showAddModal,
    showEditModal,
    showCategoryModal,
    showSortModal,
    showDeleteModal
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#16213E" />

<View style={styles.header}>
  <View style={styles.headerTop}>
    <View>
      <Text style={styles.title} allowFontScaling={true}>Tasks</Text>
      <Text style={styles.subtitle} allowFontScaling={true}>
        Hello, {user?.name} 👋
      </Text>
      <Text style={styles.dateText} allowFontScaling={true}>
        {new Date().toLocaleDateString('en-US', { 
          weekday: 'long', 
          month: 'short', 
          day: 'numeric' 
        })}
      </Text>
    </View>
    <View style={styles.headerRight}>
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
      <TouchableOpacity 
        style={styles.signOutButton}
        onPress={signOut}
        accessibilityLabel="Sign out"
      >
        <Ionicons name="log-out-outline" size={20} color="#94A3B8" />
      </TouchableOpacity>
    </View>
  </View>
</View>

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

        {/* Search and Sort Bar */}
        <View style={styles.searchSortContainer}>
          <View style={styles.searchContainer}>
            <Ionicons name="search-outline" size={20} color="#708090" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search tasks..."
              placeholderTextColor="#708090"
              value={searchQuery}
              onChangeText={(text) => {
                console.log(`🔍 Search query changed: "${text}"`);
                setSearchQuery(text);
              }}
              allowFontScaling={true}
              accessibilityLabel="Search tasks input"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity 
                onPress={() => {
                  console.log('❌ Clear search clicked');
                  setSearchQuery('');
                }}
                accessibilityLabel="Clear search"
              >
                <Ionicons name="close-circle" size={20} color="#708090" />
              </TouchableOpacity>
            )}
          </View>
          
          <TouchableOpacity 
            style={styles.sortButton}
            onPress={() => {
              console.log('📊 Sort button clicked');
              setShowSortModal(true);
            }}
            accessibilityLabel="Sort tasks"
          >
            <Ionicons name="filter" size={20} color="#708090" />
          </TouchableOpacity>
        </View>

        {/* Active Filters Display */}
        {(filterCategory !== 'All' || searchQuery || sortBy !== 'recent') && (
          <View style={styles.activeFiltersContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.activeFilters}>
                {filterCategory !== 'All' && (
                  <View style={styles.activeFilterChip}>
                    <Text style={styles.activeFilterText}>Category: {filterCategory}</Text>
                    <TouchableOpacity onPress={() => {
                      console.log(`❌ Remove category filter: ${filterCategory}`);
                      setFilterCategory('All');
                    }}>
                      <Ionicons name="close" size={16} color="#94A3B8" />
                    </TouchableOpacity>
                  </View>
                )}
                {searchQuery && (
                  <View style={styles.activeFilterChip}>
                    <Text style={styles.activeFilterText}>Search: {searchQuery}</Text>
                    <TouchableOpacity onPress={() => {
                      console.log('❌ Clear search filter');
                      setSearchQuery('');
                    }}>
                      <Ionicons name="close" size={16} color="#94A3B8" />
                    </TouchableOpacity>
                  </View>
                )}
                {sortBy !== 'recent' && (
                  <View style={styles.activeFilterChip}>
                    <Text style={styles.activeFilterText}>
                      Sort: {sortOptions.find(opt => opt.value === sortBy)?.label}
                    </Text>
                    <TouchableOpacity onPress={() => {
                      console.log(`❌ Remove sort filter: ${sortBy}`);
                      setSortBy('recent');
                    }}>
                      <Ionicons name="close" size={16} color="#94A3B8" />
                    </TouchableOpacity>
                  </View>
                )}
                <TouchableOpacity onPress={clearAllFilters} style={styles.clearAllButton}>
                  <Text style={styles.clearAllText}>Clear All</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        )}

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
            onPress={() => {
              console.log('📁 All categories filter selected');
              setFilterCategory('All');
            }}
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
                onPress={() => {
                  console.log(`📁 Category filter selected: ${cat.name}`);
                  setFilterCategory(cat.name);
                }}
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
          onPress={() => {
            console.log('➕ FAB pressed - Opening add modal');
            setShowAddModal(true);
          }}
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
        onRequestClose={() => {
          console.log('❌ Add modal closed via back button');
          setShowAddModal(false);
        }}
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
                  onPress={() => {
                    console.log('❌ Add modal closed manually');
                    setShowAddModal(false);
                  }}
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
                  onPress={() => {
                    console.log('📁 Category selector pressed');
                    setShowCategoryModal(true);
                  }}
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
                  onChangeText={(text) => {
                    console.log(`📝 Task input changed: "${text}"`);
                    setInput(text);
                  }}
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
        onRequestClose={() => {
          console.log('❌ Edit modal closed via back button');
          setShowEditModal(false);
        }}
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
                  onPress={() => {
                    console.log('❌ Edit modal closed manually');
                    setShowEditModal(false);
                  }}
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
                  onChangeText={(text) => {
                    console.log(`📝 Edit input changed: "${text}"`);
                    setEditInput(text);
                  }}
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
                    onPress={() => {
                      console.log('❌ Edit cancelled');
                      setShowEditModal(false);
                    }}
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
        onRequestClose={() => {
          console.log('❌ Category modal closed via back button');
          setShowCategoryModal(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.categoryModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle} allowFontScaling={true}>Select Category</Text>
              <TouchableOpacity 
                onPress={() => {
                  console.log('❌ Category modal closed manually');
                  setShowCategoryModal(false);
                }}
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
                    console.log(`✅ Category selected: ${cat.name}`);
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

      {/* Sort Options Modal */}
      <Modal
        visible={showSortModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          console.log('❌ Sort modal closed via back button');
          setShowSortModal(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.categoryModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle} allowFontScaling={true}>Sort Tasks</Text>
              <TouchableOpacity 
                onPress={() => {
                  console.log('❌ Sort modal closed manually');
                  setShowSortModal(false);
                }}
                accessibilityLabel="Close sort options"
              >
                <Ionicons name="close" size={28} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.categoryList}>
              {sortOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.categoryOption,
                    sortBy === option.value && styles.categoryOptionSelected
                  ]}
                  onPress={() => {
                    console.log(`✅ Sort option selected: ${option.value} (${option.label})`);
                    setSortBy(option.value);
                    setShowSortModal(false);
                  }}
                  accessibilityLabel={`Sort by ${option.label}`}
                  accessibilityRole="button"
                >
                  <Text style={styles.categoryOptionText} allowFontScaling={true}>{option.label}</Text>
                  {sortBy === option.value && (
                    <Ionicons name="checkmark-circle" size={24} color="#4ACF7C" />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        onRequestClose={cancelDelete}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle} allowFontScaling={true}>Delete Task</Text>
              <TouchableOpacity 
                onPress={cancelDelete}
                accessibilityLabel="Close delete confirmation"
              >
                <Ionicons name="close" size={28} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.modalBody}>
              <View style={styles.confirmIconContainer}>
                <Ionicons name="trash-outline" size={48} color="#EF4444" />
              </View>
              <Text style={styles.confirmText} allowFontScaling={true}>
                Delete "{taskToDelete?.task.text}"?
              </Text>
              <Text style={styles.confirmSubtext} allowFontScaling={true}>
                This task will be permanently removed from your list.
                This action cannot be undone.
              </Text>
              
              <View style={styles.confirmActions}>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.modalButtonSecondary]} 
                  onPress={cancelDelete}
                  accessibilityLabel="Cancel deletion"
                >
                  <Text style={[styles.modalButtonText, styles.modalButtonTextSecondary]} allowFontScaling={true}>
                    Cancel
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.modalButton, styles.modalButtonDanger]} 
                  onPress={confirmDelete}
                  accessibilityLabel="Confirm deletion"
                >
                  <Text style={styles.modalButtonText} allowFontScaling={true}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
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
  searchSortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 14,
    marginBottom: 12,
    gap: 12,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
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
  sortButton: {
    width: 48,
    height: 48,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#2D3A58',
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeFiltersContainer: {
    marginHorizontal: 20,
    marginBottom: 12,
  },
  activeFilters: {
    flexDirection: 'row',
    gap: 8,
  },
  activeFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#334155',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  activeFilterText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '500',
  },
  clearAllButton: {
    backgroundColor: '#475569',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  clearAllText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '500',
  },
  filterContainer: { 
    marginBottom: 16, 
    paddingLeft: 20 
  },
  filterContentContainer: { 
    paddingRight: 20, 
    gap: 8 
  },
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
  filterChipTextActive: { 
    color: '#FFFFFF' 
  },
  list: { 
    paddingHorizontal: 20, 
    paddingBottom: 120 
  },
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
  taskContent: { 
    padding: 16 
  },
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
  categoryIcon: { 
    fontSize: 20 
  },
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
  timestamp: { 
    fontSize: 12, 
    color: '#94A3B8' 
  },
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
  modalKeyboard: { 
    justifyContent: 'flex-end' 
  },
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
  confirmModalContent: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    marginHorizontal: 20,
    maxWidth: 400,
    alignSelf: 'center',
    width: '90%',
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
  modalBody: { 
    paddingHorizontal: 24, 
    paddingVertical: 24 
  },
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
  categorySelectorIcon: { 
    fontSize: 24 
  },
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
  modalButtonDisabled: { 
    backgroundColor: '#475569', 
    opacity: 0.5 
  },
  modalButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  modalActions: { 
    flexDirection: 'row', 
    gap: 12 
  },
  modalButtonSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#475569',
    flex: 1,
  },
  modalButtonTextSecondary: { 
    color: '#94A3B8' 
  },
  modalButtonDanger: {
    backgroundColor: '#EF4444',
    flex: 1,
  },
  categoryList: { 
    paddingHorizontal: 24, 
    paddingVertical: 16 
  },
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
  categoryColorDot: { 
    width: 12, 
    height: 12, 
    borderRadius: 6 
  },
  categoryOptionIcon: { 
    fontSize: 24 
  },
  categoryOptionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  confirmIconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  confirmText: {
    fontSize: 18,
    color: '#F8FAFC',
    textAlign: 'center',
    marginBottom: 8,
    fontWeight: '600',
  },
  confirmSubtext: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  confirmActions: {
    flexDirection: 'row',
    gap: 12,
  },
  headerRight: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 12,
},
dateText: {
  fontSize: 12,
  color: '#CBD5E1',
  fontWeight: '500',
},
signOutButton: {
  padding: 8,
  borderRadius: 8,
  backgroundColor: '#334155',
},
});
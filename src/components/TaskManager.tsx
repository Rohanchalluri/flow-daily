import React, { useState, useEffect } from 'react';
import { format, startOfWeek, addDays, isSameDay, isPast, isToday } from 'date-fns';
import { Calendar as CalendarIcon, CheckCircle2, Clock, Filter, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { WeeklyCalendar } from './WeeklyCalendar';
import { TaskItem } from './TaskItem';
import { AddTaskDialog } from './AddTaskDialog';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useNotifications } from '@/hooks/useNotifications';
import { cn } from '@/lib/utils';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  dueTime: string;
  date: string;
  createdAt: string;
}

export type FilterType = 'all' | 'pending' | 'completed';

export const TaskManager: React.FC = () => {
  const [tasks, setTasks] = useLocalStorage<Task[]>('flow-daily-tasks', []);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [filter, setFilter] = useState<FilterType>('all');
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [weekStart, setWeekStart] = useState<Date>(startOfWeek(new Date(), { weekStartsOn: 1 }));

  const { requestPermission, scheduleNotification } = useNotifications();

  useEffect(() => {
    requestPermission();
  }, [requestPermission]);

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    
    setTasks(prev => [...prev, newTask]);
    
    // Schedule notification if task has a due time
    if (taskData.dueTime) {
      const taskDate = new Date(taskData.date);
      const [hours, minutes] = taskData.dueTime.split(':').map(Number);
      taskDate.setHours(hours, minutes, 0, 0);
      
      if (taskDate > new Date()) {
        scheduleNotification(newTask, taskDate);
      }
    }
  };

  const updateTask = (taskId: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, ...updates } : task
    ));
  };

  const deleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(task => task.id !== taskId));
  };

  const getTasksForDate = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return tasks.filter(task => task.date === dateStr);
  };

  const getFilteredTasks = (tasksForDate: Task[]) => {
    switch (filter) {
      case 'pending':
        return tasksForDate.filter(task => !task.completed);
      case 'completed':
        return tasksForDate.filter(task => task.completed);
      default:
        return tasksForDate;
    }
  };

  const getWeekProgress = () => {
    const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
    return weekDays.map(date => {
      const dayTasks = getTasksForDate(date);
      const completed = dayTasks.filter(task => task.completed).length;
      const total = dayTasks.length;
      return {
        date,
        completed,
        total,
        percentage: total > 0 ? Math.round((completed / total) * 100) : 0
      };
    });
  };

  const tasksForSelectedDate = getTasksForDate(selectedDate);
  const filteredTasks = getFilteredTasks(tasksForSelectedDate);
  const weekProgress = getWeekProgress();

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-r from-primary to-accent">
              <CalendarIcon className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Flow Daily</h1>
              <p className="text-muted-foreground">Organize your weekly tasks</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant={filter === 'all' ? 'default' : 'secondary'} 
                   className="cursor-pointer" onClick={() => setFilter('all')}>
              All
            </Badge>
            <Badge variant={filter === 'pending' ? 'default' : 'secondary'} 
                   className="cursor-pointer" onClick={() => setFilter('pending')}>
              Pending
            </Badge>
            <Badge variant={filter === 'completed' ? 'default' : 'secondary'} 
                   className="cursor-pointer" onClick={() => setFilter('completed')}>
              Done
            </Badge>
          </div>
        </div>

        {/* Weekly Calendar */}
        <WeeklyCalendar
          weekStart={weekStart}
          setWeekStart={setWeekStart}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          weekProgress={weekProgress}
        />

        {/* Daily Tasks */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* Pending Tasks */}
          <Card className="border-border bg-gradient-to-br from-card to-card/50 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" />
                  Pending Tasks
                  {isToday(selectedDate) && (
                    <Badge variant="outline" className="ml-2">Today</Badge>
                  )}
                </CardTitle>
                <div className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="ghost"
                        className={cn(
                          "h-auto p-0 font-normal text-sm text-muted-foreground hover:text-foreground"
                        )}
                        onClick={() => console.log('Date clicked for pending tasks')}
                      >
                        {format(selectedDate, 'EEEE, MMMM d')}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={(date) => {
                          console.log('Calendar date selected:', date);
                          if (date) {
                            setSelectedDate(date);
                            console.log('Selected date updated to:', date);
                          }
                        }}
                        initialFocus
                        className="pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                  <span>• {getFilteredTasks(tasksForSelectedDate.filter(task => !task.completed)).length} tasks</span>
                </div>
              </div>
              
              <Button
                onClick={() => setIsAddTaskOpen(true)}
                disabled={isPast(selectedDate) && !isToday(selectedDate)}
                className="gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90"
              >
                <Plus className="h-4 w-4" />
                Add Task
              </Button>
            </CardHeader>
            
            <CardContent>
              {getFilteredTasks(tasksForSelectedDate.filter(task => !task.completed)).length === 0 ? (
                <div className="text-center py-8">
                  <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">
                    {filter === 'pending' || filter === 'all' ? 'No pending tasks' : 'No tasks matching filter'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {getFilteredTasks(tasksForSelectedDate.filter(task => !task.completed))
                    .sort((a, b) => a.dueTime.localeCompare(b.dueTime))
                    .map(task => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        onUpdate={updateTask}
                        onDelete={deleteTask}
                      />
                    ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Completed Tasks */}
          <Card className="border-border bg-gradient-to-br from-success/5 to-success/10 shadow-lg">
            <CardHeader>
              <div>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-success" />
                  Completed Tasks
                </CardTitle>
                <div className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="ghost"
                        className={cn(
                          "h-auto p-0 font-normal text-sm text-muted-foreground hover:text-foreground"
                        )}
                        onClick={() => console.log('Date clicked for completed tasks')}
                      >
                        {format(selectedDate, 'EEEE, MMMM d')}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={(date) => {
                          console.log('Calendar date selected:', date);
                          if (date) {
                            setSelectedDate(date);
                            console.log('Selected date updated to:', date);
                          }
                        }}
                        initialFocus
                        className="pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                  <span>• {getFilteredTasks(tasksForSelectedDate.filter(task => task.completed)).length} completed</span>
                </div>
              </div>
            </CardHeader>
            
            <CardContent>
              {getFilteredTasks(tasksForSelectedDate.filter(task => task.completed)).length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground">
                    No completed tasks yet
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {getFilteredTasks(tasksForSelectedDate.filter(task => task.completed))
                    .sort((a, b) => a.dueTime.localeCompare(b.dueTime))
                    .map(task => (
                      <TaskItem
                        key={task.id}
                        task={task}
                        onUpdate={updateTask}
                        onDelete={deleteTask}
                      />
                    ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <AddTaskDialog
          open={isAddTaskOpen}
          onOpenChange={setIsAddTaskOpen}
          onAddTask={addTask}
          selectedDate={selectedDate}
        />
      </div>
    </div>
  );
};
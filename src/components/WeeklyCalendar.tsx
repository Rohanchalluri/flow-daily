import React from 'react';
import { format, addDays, subWeeks, addWeeks, isSameDay, isToday, isPast, startOfWeek } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface WeekProgress {
  date: Date;
  completed: number;
  total: number;
  percentage: number;
}

interface WeeklyCalendarProps {
  weekStart: Date;
  setWeekStart: (date: Date) => void;
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  weekProgress: WeekProgress[];
}

export const WeeklyCalendar: React.FC<WeeklyCalendarProps> = ({
  weekStart,
  setWeekStart,
  selectedDate,
  setSelectedDate,
  weekProgress,
}) => {
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <Card className="border-border bg-gradient-to-br from-card to-card/50 shadow-lg">
      <CardContent className="p-6">
        {/* Week Navigation */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setWeekStart(subWeeks(weekStart, 1))}
            className="gap-2"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                className="text-lg font-semibold hover:bg-accent/50 h-auto p-2"
              >
                {format(weekStart, 'MMM d')} - {format(addDays(weekStart, 6), 'MMM d, yyyy')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="center">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => {
                  if (date) {
                    setSelectedDate(date);
                    // Set week start to the beginning of the selected date's week (Monday)
                    const newWeekStart = startOfWeek(date, { weekStartsOn: 1 });
                    setWeekStart(newWeekStart);
                  }
                }}
                initialFocus
                className="pointer-events-auto"
              />
            </PopoverContent>
          </Popover>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => setWeekStart(addWeeks(weekStart, 1))}
            className="gap-2"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2">
          {weekDays.map((day, index) => {
            const dayProgress = weekProgress[index];
            const isSelected = isSameDay(day, selectedDate);
            const isDayToday = isToday(day);
            const isPastDay = isPast(day) && !isDayToday;

            return (
              <div key={day.toISOString()} className="flex flex-col">
                {/* Day Header */}
                <div className="text-center text-sm font-medium text-muted-foreground mb-2">
                  {dayNames[index]}
                </div>
                
                {/* Day Card */}
                <Card
                  className={cn(
                    "cursor-pointer transition-all duration-200 hover:shadow-md",
                    isSelected && "ring-2 ring-primary shadow-lg scale-105",
                    isDayToday && "bg-gradient-to-br from-primary/10 to-accent/10",
                    isPastDay && "opacity-60"
                  )}
                  onClick={() => setSelectedDate(day)}
                >
                  <CardContent className="p-3">
                    <div className="text-center">
                      <div className={cn(
                        "text-lg font-semibold mb-2",
                        isDayToday && "text-primary",
                        isSelected && "text-primary"
                      )}>
                        {format(day, 'd')}
                      </div>
                      
                      {/* Progress */}
                      {dayProgress.total > 0 && (
                        <div className="space-y-2">
                          <Progress 
                            value={dayProgress.percentage} 
                            className="h-2"
                          />
                          <div className="text-xs text-muted-foreground">
                            {dayProgress.completed}/{dayProgress.total}
                          </div>
                        </div>
                      )}
                      
                      {dayProgress.total === 0 && (
                        <div className="text-xs text-muted-foreground">
                          No tasks
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
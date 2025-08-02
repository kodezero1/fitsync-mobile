import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Vibration,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { TimeSet } from '../../utils/classes/sets';

interface TimerSetComponentProps {
  set: TimeSet;
  setIndex: number;
  exerciseIndex: number;
  showStartStop: boolean;
  onTimeChange: (setData: TimeSet, exerciseIndex: number, setIndex: number) => void;
}

const TimerSetComponent: React.FC<TimerSetComponentProps> = ({
  set,
  setIndex,
  exerciseIndex,
  showStartStop,
  onTimeChange,
}) => {
  const { theme } = useTheme();
  const [isRunning, setIsRunning] = useState(set.ongoing || false);
  const [currentTime, setCurrentTime] = useState(set.duration || 0);
  const [isPaused, setIsPaused] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isRunning && !isPaused && startTime) {
      interval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        setCurrentTime(elapsed);
        
        const updatedSet = new TimeSet({
          ...set,
          duration: elapsed,
          ongoing: true,
          startedAt: new Date(startTime).toISOString(),
        });
        onTimeChange(updatedSet, exerciseIndex, setIndex);
      }, 100); // Update every 100ms for smooth display
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, isPaused, startTime, exerciseIndex, setIndex, onTimeChange]);

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    const now = Date.now();
    setStartTime(now);
    setIsRunning(true);
    setIsPaused(false);
    Vibration.vibrate(50);
    
    const updatedSet = new TimeSet({
      ...set,
      ongoing: true,
      startedAt: new Date(now).toISOString(),
    });
    onTimeChange(updatedSet, exerciseIndex, setIndex);
  };

  const handlePause = () => {
    setIsPaused(true);
    Vibration.vibrate(50);
  };

  const handleResume = () => {
    if (startTime) {
      // Adjust start time to account for paused duration
      const pausedDuration = Date.now() - startTime - (currentTime * 1000);
      setStartTime(Date.now() - (currentTime * 1000));
    }
    setIsPaused(false);
    Vibration.vibrate(50);
  };

  const handleStop = () => {
    setIsRunning(false);
    setIsPaused(false);
    Vibration.vibrate([100, 50]);
    
    const updatedSet = new TimeSet({
      ...set,
      duration: currentTime,
      ongoing: false,
      completed: currentTime > 0,
    });
    onTimeChange(updatedSet, exerciseIndex, setIndex);
  };

  const handleReset = () => {
    setIsRunning(false);
    setIsPaused(false);
    setCurrentTime(0);
    setStartTime(null);
    Vibration.vibrate(25);
    
    const updatedSet = new TimeSet({
      ...set,
      duration: 0,
      ongoing: false,
      completed: false,
      startedAt: undefined,
    });
    onTimeChange(updatedSet, exerciseIndex, setIndex);
  };

  const getTimerColor = () => {
    if (isRunning && !isPaused) return theme.colors.accent;
    if (isPaused) return '#FFA500'; // Orange for paused
    if (currentTime > 0) return theme.colors.success || '#28A745';
    return theme.colors.textLight;
  };

  return (
    <View style={styles.container}>
      {/* Timer Display */}
      <View style={[styles.timerDisplay, { backgroundColor: theme.colors.surface }]}>
        <Text style={[styles.timerText, { color: getTimerColor() }]}>
          {formatTime(currentTime)}
        </Text>
      </View>

      {/* Timer Controls */}
      {showStartStop && (
        <View style={styles.controlsContainer}>
          {!isRunning ? (
            <TouchableOpacity
              style={[styles.controlButton, { backgroundColor: theme.colors.accent }]}
              onPress={handleStart}
            >
              <Ionicons name="play" size={16} color={theme.colors.accentText} />
            </TouchableOpacity>
          ) : (
            <>
              {!isPaused ? (
                <TouchableOpacity
                  style={[styles.controlButton, { backgroundColor: '#FFA500' }]}
                  onPress={handlePause}
                >
                  <Ionicons name="pause" size={16} color="white" />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={[styles.controlButton, { backgroundColor: theme.colors.accent }]}
                  onPress={handleResume}
                >
                  <Ionicons name="play" size={16} color={theme.colors.accentText} />
                </TouchableOpacity>
              )}
              
              <TouchableOpacity
                style={[styles.controlButton, { backgroundColor: theme.colors.danger }]}
                onPress={handleStop}
              >
                <Ionicons name="stop" size={16} color="white" />
              </TouchableOpacity>
            </>
          )}

          {currentTime > 0 && (
            <TouchableOpacity
              style={[styles.controlButton, { backgroundColor: theme.colors.surface }]}
              onPress={handleReset}
            >
              <Ionicons name="refresh" size={16} color={theme.colors.textLight} />
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  timerDisplay: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  timerText: {
    fontSize: 18,
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  controlsContainer: {
    flexDirection: 'row',
    marginLeft: 12,
  },
  controlButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
});

export default TimerSetComponent;
import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { useTheme } from '../contexts/ThemeContext';

const screenWidth = Dimensions.get('window').width;

export interface ChartData {
  date: string;
  weight?: number;
  time?: number;
  timeMs?: number;
  timeString?: string;
}

interface Props {
  data: ChartData[];
  metric: 'weight' | 'time' | 'distance';
  title?: string;
  onDataPointClick?: (data: { index: number; value: number; dataset: any }) => void;
}

const ProgressChart: React.FC<Props> = ({ 
  data, 
  metric, 
  title,
  onDataPointClick 
}) => {
  const { theme } = useTheme();

  if (!data || data.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
        <Text style={[styles.noDataText, { color: theme.colors.textLight }]}>
          No data available
        </Text>
      </View>
    );
  }

  const chartConfig = {
    backgroundColor: theme.colors.surface,
    backgroundGradientFrom: theme.colors.surface,
    backgroundGradientTo: theme.colors.surface,
    decimalPlaces: metric === 'weight' ? 1 : 0,
    color: (opacity = 1) => `rgba(${hexToRgb(theme.colors.accent)}, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(${hexToRgb(theme.colors.text)}, ${opacity})`,
    style: {
      borderRadius: 8,
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: theme.colors.accent,
    },
    propsForBackgroundLines: {
      strokeDasharray: '',
      stroke: theme.colors.outline,
      strokeWidth: 1,
    },
  };

  const formatLabel = (value: string, index: number) => {
    if (data.length <= 5) return value;
    return index % Math.ceil(data.length / 5) === 0 ? value : '';
  };

  const renderWeightChart = () => {
    const chartData = {
      labels: data.map((item, index) => formatLabel(item.date, index)),
      datasets: [
        {
          data: data.map(item => item.weight || 0),
          color: (opacity = 1) => `rgba(${hexToRgb(theme.colors.accent)}, ${opacity})`,
          strokeWidth: 2,
        },
      ],
    };

    return (
      <LineChart
        data={chartData}
        width={screenWidth - 32}
        height={200}
        chartConfig={chartConfig}
        bezier
        style={styles.chart}
        onDataPointClick={onDataPointClick}
      />
    );
  };

  const renderTimeChart = () => {
    const chartData = {
      labels: data.map((item, index) => formatLabel(item.date, index)),
      datasets: [
        {
          data: data.map(item => item.timeMs || item.time || 0),
        },
      ],
    };

    return (
      <BarChart
        data={chartData}
        width={screenWidth - 32}
        height={200}
        chartConfig={chartConfig}
        style={styles.chart}
        showValuesOnTopOfBars
        onDataPointClick={onDataPointClick}
      />
    );
  };

  const renderChart = () => {
    switch (metric) {
      case 'weight':
        return renderWeightChart();
      case 'time':
        return renderTimeChart();
      case 'distance':
        return renderWeightChart(); // Distance charts use same format as weight
      default:
        return renderWeightChart();
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
      {title && (
        <Text style={[styles.title, { color: theme.colors.text }]}>
          {title}
        </Text>
      )}
      {renderChart()}
    </View>
  );
};

// Helper function to convert hex to RGB
const hexToRgb = (hex: string): string => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return '0, 0, 0';
  
  const r = parseInt(result[1], 16);
  const g = parseInt(result[2], 16);
  const b = parseInt(result[3], 16);
  
  return `${r}, ${g}, ${b}`;
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    padding: 16,
    margin: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  chart: {
    borderRadius: 8,
  },
  noDataText: {
    textAlign: 'center',
    fontSize: 14,
    fontStyle: 'italic',
    paddingVertical: 40,
  },
});

export default ProgressChart;
import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors, BorderRadius, Spacing } from '../constants/theme';

interface BadgeProps {
  text: string;
  variant?: 'success' | 'error' | 'warning' | 'info' | 'primary';
  size?: 'small' | 'medium';
  style?: ViewStyle;
}

export const Badge: React.FC<BadgeProps> = ({
  text,
  variant = 'primary',
  size = 'medium',
  style,
}) => {
  return (
    <View style={[styles.badge, styles[variant], styles[size], style]}>
      <Text style={[styles.text, styles[`${size}Text`]]}>{text}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.sm,
    alignSelf: 'flex-start',
  },
  // Variants
  success: {
    backgroundColor: `${Colors.success}20`,
  },
  error: {
    backgroundColor: `${Colors.error}20`,
  },
  warning: {
    backgroundColor: `${Colors.warning}20`,
  },
  info: {
    backgroundColor: `${Colors.info}20`,
  },
  primary: {
    backgroundColor: `${Colors.primary}20`,
  },
  // Sizes
  small: {
    paddingVertical: 2,
    paddingHorizontal: Spacing.xs,
  },
  medium: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
  },
  text: {
    fontWeight: '600',
  },
  smallText: {
    fontSize: 10,
    color: Colors.gray[700],
  },
  mediumText: {
    fontSize: 12,
    color: Colors.gray[700],
  },
});
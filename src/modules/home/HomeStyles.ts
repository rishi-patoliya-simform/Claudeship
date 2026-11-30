import { StyleSheet } from 'react-native';
import { Colors, scale, type ThemeMode } from '../../theme';

/**
 * A StyleSheet object that contains all of the home screen styles.
 * @param {ThemeMode} theme - The theme to use for the styles.
 * @returns {StyleSheet} A StyleSheet object containing all of the home screen styles.
 */
const styles = (theme: ThemeMode) =>
  StyleSheet.create({
    content: {
      gap: scale(12),
      padding: scale(20)
    },
    screenView: {
      backgroundColor: Colors[theme]?.white,
      flex: 1
    },
    textView: {
      color: Colors[theme]?.black
    }
  });

export default styles;

import debounce from 'lodash/debounce';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, type GestureResponderEvent } from 'react-native';
import { useTheme } from '../../hooks';
import { Spinner } from '../spinner';
import { Text } from '../text';
import {
  activityIndicatorColor,
  buttonDefaultStyles,
  buttonVariantStyles,
  getTextVariant,
  PRESS_IN_SPRING,
  PRESS_OUT_SPRING,
  PRESSED_OPACITY,
  PRESSED_SCALE,
  textColor
} from './CustomButtonStyles';
import type { CustomButtonProps } from './CustomButtonTypes';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * The button component.
 *
 * Features:
 * - Springs down in scale and fades slightly while pressed (native driver)
 * - Optional leading-edge debounce on `onPress`
 * - Loading spinner and disabled state
 *
 * @param {CustomButtonProps} props - the props for the button component.
 * @returns {React.ReactElement} A React Element.
 */
const CustomButton = ({
  variant = 'solid',
  title,
  loading = false,
  disabled,
  onPress,
  onPressIn,
  onPressOut,
  titleProps,
  debounceTime = 300,
  enableDebounce = true,
  style,
  ...rest
}: CustomButtonProps) => {
  const { styles: buttonStyles, theme } = useTheme(buttonDefaultStyles);
  const { styles: variantStyles } = useTheme(buttonVariantStyles);
  const pressProgress = useRef(new Animated.Value(0)).current;
  const [pressed, setPressed] = useState<boolean>(false);
  // Pressed state is only needed for a function-style `style`; skip the re-render otherwise
  const tracksPressed = typeof style === 'function';

  const titleVariant = titleProps?.variant ?? getTextVariant(variant);

  // Debounce the onPress function only if enableDebounce is true
  // onPress is kept in a ref so inline callbacks don't recreate (and reset) the debounce
  const onPressRef = useRef(onPress);
  useLayoutEffect(() => {
    onPressRef.current = onPress;
  }, [onPress]);
  const debouncedOnPress = useMemo(
    () =>
      enableDebounce
        ? debounce((event: GestureResponderEvent) => onPressRef.current?.(event), debounceTime, {
            leading: true,
            trailing: false
          })
        : undefined,
    [enableDebounce, debounceTime]
  );
  const handleOnPress = debouncedOnPress ?? onPress;

  useEffect(() => () => debouncedOnPress?.cancel(), [debouncedOnPress]);

  const animateTo = useCallback(
    (toValue: number) => {
      Animated.spring(pressProgress, {
        toValue,
        ...(toValue ? PRESS_IN_SPRING : PRESS_OUT_SPRING),
        useNativeDriver: true
      }).start();
    },
    [pressProgress]
  );

  const handlePressIn = useCallback(
    (event: GestureResponderEvent) => {
      if (tracksPressed) setPressed(true);
      animateTo(1);
      onPressIn?.(event);
    },
    [animateTo, onPressIn, tracksPressed]
  );

  const handlePressOut = useCallback(
    (event: GestureResponderEvent) => {
      if (tracksPressed) setPressed(false);
      animateTo(0);
      onPressOut?.(event);
    },
    [animateTo, onPressOut, tracksPressed]
  );

  const pressAnimationStyle = useMemo(
    () => ({
      opacity: pressProgress.interpolate({
        inputRange: [0, 1],
        outputRange: [1, PRESSED_OPACITY]
      }),
      transform: [
        {
          scale: pressProgress.interpolate({
            inputRange: [0, 1],
            outputRange: [1, PRESSED_SCALE]
          })
        }
      ]
    }),
    [pressProgress]
  );

  return (
    <AnimatedPressable
      style={[
        buttonStyles.defaultButtonStyle,
        variantStyles[variant],
        pressAnimationStyle,
        disabled && buttonStyles.disabledButtonStyle,
        typeof style === 'function' ? style({ pressed, hovered: false }) : style
      ]}
      disabled={loading || disabled}
      onPress={handleOnPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      {...rest}
    >
      {loading ? (
        <Spinner color={activityIndicatorColor(variant, theme)} />
      ) : (
        <Text
          variant={titleVariant}
          {...titleProps}
          style={[{ color: textColor(variant, theme) }, titleProps?.style]}
        >
          {title}
        </Text>
      )}
    </AnimatedPressable>
  );
};

export default CustomButton;

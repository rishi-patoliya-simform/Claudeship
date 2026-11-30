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
  DISABLED_OPACITY,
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
  const disabledOpacity = useRef(new Animated.Value(disabled ? DISABLED_OPACITY : 1)).current;
  // Only tracked when `style` is a function, so static styles animate without JS re-renders
  const [pressed, setPressed] = useState<boolean>(false);
  const isStyleFunction = typeof style === 'function';
  const isInactive = loading || !!disabled;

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

  // Keep the disabled opacity in the animated pipeline so it never fights the press opacity
  useEffect(() => {
    disabledOpacity.setValue(disabled ? DISABLED_OPACITY : 1);
  }, [disabled, disabledOpacity]);

  // Pressable may skip onPressOut when it becomes disabled mid-press, so release here
  useEffect(() => {
    if (isInactive) {
      setPressed(false);
      animateTo(0);
    }
  }, [isInactive, animateTo]);

  const handlePressIn = useCallback(
    (event: GestureResponderEvent) => {
      if (isStyleFunction) setPressed(true);
      animateTo(1);
      onPressIn?.(event);
    },
    [animateTo, isStyleFunction, onPressIn]
  );

  const handlePressOut = useCallback(
    (event: GestureResponderEvent) => {
      if (isStyleFunction) setPressed(false);
      animateTo(0);
      onPressOut?.(event);
    },
    [animateTo, isStyleFunction, onPressOut]
  );

  const pressAnimationStyle = useMemo(
    () => ({
      opacity: Animated.multiply(
        pressProgress.interpolate({
          inputRange: [0, 1],
          outputRange: [1, PRESSED_OPACITY]
        }),
        disabledOpacity
      ),
      transform: [
        {
          scale: pressProgress.interpolate({
            inputRange: [0, 1],
            outputRange: [1, PRESSED_SCALE]
          })
        }
      ]
    }),
    [pressProgress, disabledOpacity]
  );

  return (
    <AnimatedPressable
      style={[
        buttonStyles.defaultButtonStyle,
        variantStyles[variant],
        pressAnimationStyle,
        isStyleFunction ? style({ pressed, hovered: false }) : style
      ]}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: isInactive, busy: loading }}
      disabled={isInactive}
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

import { useEffect, useMemo, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';
import { scale } from '../theme';

const ENTRANCE_DURATION = 400;
const ENTRANCE_OFFSET = scale(24);

/**
 * Animated style returned by `useEntranceAnimation`.
 */
export interface EntranceAnimationStyle {
  opacity: Animated.Value;
  transform: [{ translateY: Animated.AnimatedInterpolation<number> }];
}

/**
 * Fades and slides content up into place when the component mounts.
 *
 * Features:
 * - Runs on the native driver (opacity + transform only)
 * - Skips the motion when the OS "Reduce Motion" setting is on
 * - Stops the animation on unmount
 *
 * @param delay - Optional delay in milliseconds before the animation starts.
 * @returns An animated style to spread onto an `Animated.View`.
 *
 * @example
 * ```tsx
 * const entranceStyle = useEntranceAnimation();
 * return <Animated.View style={[styles.screenView, entranceStyle]} />;
 * ```
 */
const useEntranceAnimation = (delay: number = 0): EntranceAnimationStyle => {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let animation: Animated.CompositeAnimation | undefined;
    // isReduceMotionEnabled() takes no signal, so the controller marks the result as stale on unmount
    const controller = new AbortController();

    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduceMotion) => {
        if (controller.signal.aborted) return;
        if (reduceMotion) {
          progress.setValue(1);
          return;
        }
        animation = Animated.timing(progress, {
          toValue: 1,
          duration: ENTRANCE_DURATION,
          delay,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true
        });
        animation.start();
      })
      .catch(() => {
        if (!controller.signal.aborted) progress.setValue(1);
      });

    return () => {
      controller.abort();
      animation?.stop();
    };
  }, [delay, progress]);

  return useMemo<EntranceAnimationStyle>(
    () => ({
      opacity: progress,
      transform: [
        {
          translateY: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [ENTRANCE_OFFSET, 0]
          })
        }
      ]
    }),
    [progress]
  );
};

export default useEntranceAnimation;

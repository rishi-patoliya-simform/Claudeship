import React, { type FC } from 'react';
import { Animated, Text } from 'react-native';
import { Strings } from '../../constants';
import { useEntranceAnimation, useTheme } from '../../hooks';
import styleSheet from './DetailsStyles';

/**
 * A functional component that renders the details screen.
 * @returns {React.ReactElement} A function component that returns a view with a text element.
 */
const DetailScreen: FC = (): React.ReactElement => {
  const { styles } = useTheme(styleSheet);
  const entranceStyle = useEntranceAnimation();
  return (
    <Animated.View style={[styles.screenView, entranceStyle]}>
      <Text style={styles.textView}>{Strings.Details.detailsScreenTitle}</Text>
    </Animated.View>
  );
};

export default DetailScreen;

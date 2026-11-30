import React, { type FC } from 'react';
import { Animated, Text, View } from 'react-native';
import { Strings } from '../../constants';
import { useEntranceAnimation, useTheme } from '../../hooks';
import styleSheet from './DetailsStyles';

/**
 * A functional component that renders the details screen.
 * The background stays in place while the content fades and slides in on mount.
 * @returns {React.ReactElement} A function component that returns a view with a text element.
 */
const DetailScreen: FC = (): React.ReactElement => {
  const { styles } = useTheme(styleSheet);
  const entranceStyle = useEntranceAnimation();
  return (
    <View style={styles.screenView}>
      <Animated.View style={entranceStyle}>
        <Text style={styles.textView}>{Strings.Details.detailsScreenTitle}</Text>
      </Animated.View>
    </View>
  );
};

export default DetailScreen;

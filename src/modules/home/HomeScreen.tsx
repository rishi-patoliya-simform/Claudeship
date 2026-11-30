import React, { type FC } from 'react';
import { Animated, Text, View } from 'react-native';
import { CustomButton } from '../../components';
import { ROUTES, Strings } from '../../constants';
import { useEntranceAnimation, useTheme } from '../../hooks';
import { ThemeModeEnum } from '../../theme';
import { navigateWithParam } from '../../utils';
import styleSheet from './HomeStyles';

/**
 * The HomeScreen component with navigation and theme buttons.
 * Content fades in on mount and buttons animate on press.
 * @returns {React.ReactElement} A React element.
 */
const HomeScreen: FC = (): React.ReactElement => {
  const { styles, changeTheme } = useTheme(styleSheet);
  const entranceStyle = useEntranceAnimation();

  return (
    <View style={styles.screenView}>
      <Animated.View style={[styles.content, entranceStyle]}>
        <Text style={styles.textView}>{Strings.Home.homeScreenTitle}</Text>
        <CustomButton
          title={Strings.Home.details}
          onPress={() => navigateWithParam(ROUTES.Details)}
        />
        <CustomButton
          variant="outline"
          title={Strings.Home.lightTheme}
          onPress={() => changeTheme(ThemeModeEnum.light)}
        />
        <CustomButton
          variant="outline"
          title={Strings.Home.darkTheme}
          onPress={() => changeTheme(ThemeModeEnum.dark)}
        />
      </Animated.View>
    </View>
  );
};

export default HomeScreen;

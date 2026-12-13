import React, {useRef} from 'react';
import {Animated, Pressable, StyleSheet, ViewStyle} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import {radius, useAppTheme} from '../theme';

type Props = {
  favourite: boolean;
  onPress: () => void;
  size?: number;
  elevated?: boolean;
  style?: ViewStyle;
};

export function FavouriteButton({
  favourite,
  onPress,
  size = 20,
  elevated = false,
  style,
}: Props) {
  const {colors} = useAppTheme();
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.spring(scale, {
        toValue: 1.28,
        speed: 40,
        bounciness: 14,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        speed: 28,
        bounciness: 10,
        useNativeDriver: true,
      }),
    ]).start();
    onPress();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        favourite ? 'Remove from favourites' : 'Add to favourites'
      }
      accessibilityState={{selected: favourite}}
      onPress={handlePress}
      hitSlop={8}
      style={[
        styles.button,
        elevated && {
          backgroundColor: favourite ? colors.dangerSoft : colors.surface,
          borderColor: favourite ? colors.danger : colors.border,
        },
        elevated && styles.bordered,
        !elevated &&
          favourite && {
            backgroundColor: colors.dangerSoft,
          },
        style,
      ]}>
      <Animated.View style={{transform: [{scale}]}}>
        <Feather
          name="heart"
          size={size}
          color={favourite ? colors.danger : colors.muted}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bordered: {
    borderWidth: 1,
  },
});

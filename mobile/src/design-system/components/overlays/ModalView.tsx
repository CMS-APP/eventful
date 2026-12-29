import Animated, {
  useAnimatedKeyboard,
  useAnimatedStyle
} from "react-native-reanimated";

import React from "react";

import {
  Modal,
  StyleSheet,
  TouchableWithoutFeedback,
  View
} from "react-native";

import { colors } from "@/design-system/tokens/colors";
import { padding } from "@/design-system/tokens/padding";

interface ModalViewProps {
  children: React.ReactNode;
  show: boolean;
  setShow: (show: boolean) => void;
  backgroundColor?: string;
  borderColor?: string;
}

export function ModalView({
  children,
  show,
  setShow,
  backgroundColor = colors.white,
  borderColor = colors.lightGray + "40"
}: ModalViewProps) {
  const keyboard = useAnimatedKeyboard();
  const keyboardStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -keyboard.height.value / 2 }]
  }));

  return (
    <Modal
      animationType="fade"
      transparent
      visible={show}
      onRequestClose={() => setShow(false)}
    >
      <View style={styles.modalOverlay}>
        <TouchableWithoutFeedback onPress={() => setShow(false)}>
          <View style={styles.overlayTouchable} />
        </TouchableWithoutFeedback>
        <Animated.View
          style={[
            styles.modalContent,
            { backgroundColor, borderColor },
            keyboardStyle
          ]}
        >
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContent: {
    ...padding.largeWidget,
    alignItems: "stretch",
    alignSelf: "stretch",
    borderWidth: 0.5,
    gap: 12,
    margin: 24
  },
  modalOverlay: {
    backgroundColor: colors.blackTransparent,
    flex: 1,
    justifyContent: "center"
  },
  overlayTouchable: {
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0
  }
});

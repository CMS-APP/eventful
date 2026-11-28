import LottieView from "lottie-react-native";

interface LoadingIndicatorProps {
  size?: number;
}

export function LoadingIndicator({ size = 100 }: LoadingIndicatorProps) {
  return (
    <LottieView
      source={require("@/assets/animations/loading.json")}
      autoPlay
      loop
      resizeMode="contain"
      style={{ width: size, height: size * 1.25 }}
    />
  );
}

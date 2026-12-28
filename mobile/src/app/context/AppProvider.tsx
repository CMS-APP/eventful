import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  SafeAreaProvider,
  initialWindowMetrics
} from "react-native-safe-area-context";
import { Provider } from "react-redux";

import React from "react";

import { StyleSheet } from "react-native";

import { AlertModalProvider } from "@/app/context/alertModal/AlertModalProvider";
import { ErrorBoundary } from "@/app/context/error/ErrorBoundary";
import { BootProvider } from "@/app/context/loading/BootProvider";
import { LoadingModalProvider } from "@/app/context/loading/LoadingModalProvider";
import { NetworkProvider } from "@/app/context/network/NetworkProvider";
import { PaymentProvider } from "@/app/context/payment/PaymentProvider";
import { PhotoBoothUploadProvider } from "@/app/context/photoBoothUpload/PhotoBoothUploadProvider";
import { ToastProvider } from "@/app/context/toast/ToastProvider";
import { userStore } from "@/store/UserSlice";

export function AppProvider({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <Provider store={userStore}>
          <NetworkProvider>
            <ToastProvider>
              <AlertModalProvider>
                <LoadingModalProvider>
                  <PaymentProvider>
                    <PhotoBoothUploadProvider>
                      <BootProvider>
                        <GestureHandlerRootView
                          style={styles.gestureHandlerRootView}
                        >
                          {children}
                        </GestureHandlerRootView>
                      </BootProvider>
                    </PhotoBoothUploadProvider>
                  </PaymentProvider>
                </LoadingModalProvider>
              </AlertModalProvider>
            </ToastProvider>
          </NetworkProvider>
        </Provider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  gestureHandlerRootView: {
    flex: 1
  }
});

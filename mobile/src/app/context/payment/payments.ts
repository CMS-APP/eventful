import { PurchasesStoreProduct } from "react-native-purchases";

import { Platform } from "react-native";

import { StackNavigationProp } from "@react-navigation/stack";

import { AppStackParamList } from "@/app/navigation";
import i18n from "@/locale/i18n";
import { Subscription } from "@/types/Subscription";
import { logError } from "@/utils/logging";

import { SubscriptionTypes } from "./const";

export type PlanType = "photoBooth" | "premium";

type ProductStore = Platform["OS"] | "test";

const PRODUCT_STORE: ProductStore = __DEV__ ? "test" : Platform.OS;

function getSubscriptionProduct(
  products: PurchasesStoreProduct[],
  type: "photo_booth" | "premium",
  period: "monthly" | "yearly",
  platform: ProductStore
): Subscription | null {
  const key = type + "_" + period + "_" + platform;
  const value =
    SubscriptionTypes[key.toUpperCase() as keyof typeof SubscriptionTypes];
  const product = products.find((p) => p.identifier === value);
  if (!product) {
    logError("No product found: Payment Failed");
    return null;
  }

  return {
    id: product.identifier,
    title: i18n.t(
      period === "monthly"
        ? "app.payments.monthlyTitle"
        : "app.payments.yearlyTitle"
    ),
    description: "",
    priceString:
      period === "monthly"
        ? i18n.t("app.payments.pricePerMonth", {
            price: product.pricePerMonthString
          })
        : i18n.t("app.payments.pricePerYear", {
            price: product.pricePerYearString
          }),
    packageType: "subscription",
    monthlyPrice: product.pricePerMonthString
  };
}

function getYearlyDiscountDescription(
  products: PurchasesStoreProduct[],
  type: "photo_booth" | "premium",
  platform: ProductStore
): string {
  const monthlyKey = (
    type +
    "_monthly_" +
    platform
  ).toUpperCase() as keyof typeof SubscriptionTypes;
  const yearlyKey = (
    type +
    "_yearly_" +
    platform
  ).toUpperCase() as keyof typeof SubscriptionTypes;
  const monthlyProduct = products.find(
    (p) => p.identifier === SubscriptionTypes[monthlyKey]
  );
  const yearlyProduct = products.find(
    (p) => p.identifier === SubscriptionTypes[yearlyKey]
  );
  if (!monthlyProduct?.pricePerYear || !yearlyProduct?.pricePerYear) {
    return "";
  }

  const discountPercent = Math.floor(
    (1 - yearlyProduct.pricePerYear / monthlyProduct.pricePerYear) * 100
  );
  return discountPercent > 0
    ? i18n.t("app.payments.yearlyDiscount", { percent: discountPercent })
    : "";
}

export function getPhotoBoothProducts(
  products: PurchasesStoreProduct[]
): Subscription[] {
  const monthly = getSubscriptionProduct(
    products,
    "photo_booth",
    "monthly",
    PRODUCT_STORE
  );
  const yearly = getSubscriptionProduct(
    products,
    "photo_booth",
    "yearly",
    PRODUCT_STORE
  );
  if (monthly && yearly) {
    yearly.description = getYearlyDiscountDescription(
      products,
      "photo_booth",
      PRODUCT_STORE
    );
    return [yearly, monthly];
  }
  return [];
}

export function getPremiumProducts(
  products: PurchasesStoreProduct[]
): Subscription[] {
  const monthly = getSubscriptionProduct(
    products,
    "premium",
    "monthly",
    PRODUCT_STORE
  );
  const yearly = getSubscriptionProduct(
    products,
    "premium",
    "yearly",
    PRODUCT_STORE
  );
  if (monthly && yearly) {
    yearly.description = getYearlyDiscountDescription(
      products,
      "premium",
      PRODUCT_STORE
    );
    return [yearly, monthly];
  }
  return [];
}

export async function subscribeToProduct(
  products: PurchasesStoreProduct[],
  selectedSubscription: Subscription,
  plan: PlanType,
  purchasePackage: (
    product: PurchasesStoreProduct,
    type: string
  ) => Promise<string>,
  navigation: StackNavigationProp<AppStackParamList>
) {
  const selectedProduct = products.find(
    (product) => product.identifier === selectedSubscription.id
  );

  if (!selectedProduct) {
    throw new Error("Selected product not found");
  }

  const result = await purchasePackage(selectedProduct, plan);
  if (result !== "success") {
    if (result !== "cancelled") {
      throw new Error("Purchase error");
    }
    return;
  }

  navigation.navigate("Celebration", {
    type: plan
  });
}

export interface Subscription {
  id: string;
  title: string;
  description: string;
  priceString: string;
  packageType: string;
  monthlyPrice?: string | null;
}

import { ShopPage } from "@/modules/store/pages/shop.page";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  const resolvedParams = await searchParams;
  return <ShopPage searchParams={resolvedParams} />;
}

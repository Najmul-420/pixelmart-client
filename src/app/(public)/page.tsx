import type { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import CategoryStrip from "@/components/home/CategoryStrip";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import TrendingProducts from "@/components/home/TrendingProducts";
import AiFinderBanner from "@/components/home/AiFinderBanner";
import HowItWorks from "@/components/home/HowItWorks";
import FeaturedCreators from "@/components/home/FeaturedCreators";
import CustomerReviews from "@/components/home/CustomerReviews";

export const metadata: Metadata = {
  title: "PixelMart — Creative Studio & Digital Foundry",
  description:
    "Discover hand-picked UI kits, icons, fonts, 3D, templates, code and audio from independent creators. Search with AI, pay securely with Stripe and download instantly.",
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CategoryStrip />
      <FeaturedProducts />
      <WhyChooseUs />
      <TrendingProducts />
      <AiFinderBanner />
      <HowItWorks />
      <FeaturedCreators />
      <CustomerReviews />
    </>
  );
}

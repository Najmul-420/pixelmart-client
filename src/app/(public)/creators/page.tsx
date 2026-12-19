import type { Metadata } from "next";
import CreatorsClient from "./CreatorsClient";

export const metadata: Metadata = {
  title: "Creators",
  description:
    "Meet the independent designers, illustrators, type designers and developers publishing production-ready digital assets on PixelMart.",
};

export default function CreatorsPage() {
  return <CreatorsClient />;
}

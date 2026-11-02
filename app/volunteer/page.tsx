import type { Metadata } from "next";
import VolunteerSite from "@/components/volunteer";
import "./volunteer.css";

export const metadata: Metadata = {
  title: "Volunteer with us · Penny Appeal Caribbean",
  description:
    "Join #TeamOrange, our volunteer team. Help at events, host a community fundraiser or support our community partners, as often as your time allows.",
};

export default function VolunteerPage() {
  return <VolunteerSite />;
}

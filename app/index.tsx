import "@/global.css";
import { Redirect } from "expo-router";

import { useSession } from "@/hooks/useSession";

const Index = () => {
  const { status } = useSession();

  if (status === "loading") return null;

  return <Redirect href={status === "signedIn" ? "/(tabs)" : "/(auth)/sign-in"} />;
}


export default Index;
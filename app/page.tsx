import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ChatApp } from "@/components/chat/ChatApp";

export default function Page() {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-100">
      <Header />
      <ChatApp />
      <Footer />
    </div>
  );
}

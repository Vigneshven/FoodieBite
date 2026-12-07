import AIAssistant from "@/component/customer/ai-assistent/AIAssistent";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <main>
        {children}
        <AIAssistant />
      </main>
    </div>
  );
}

import Link from "next/link";
import { ArrowRight, AudioLines, BookOpen, Phone } from "lucide-react";
import { Button } from "./ui/button";

export default function HeroSection() {
  return (
    <section className="relative mx-auto max-w-6xl px-6 pb-16 pt-20 sm:pt-28">
      <div className="max-w-3xl">
        <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-purple-400/30 bg-purple-400/10 px-4 py-2 text-sm text-purple-300"><AudioLines size={16} aria-hidden="true" /> Maklach AI · Voice assistants</p>
        <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-6xl lg:text-7xl">Give every call<br /><span className="text-purple-400">a clear purpose.</span></h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">Create an AI voice assistant, give it your knowledge, and try a conversation in your browser. Manage contacts and connect Twilio for phone calls from one workspace.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg"><Link href="/signup">Create your assistant <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" /></Link></Button>
          <Button asChild size="lg" variant="outline"><Link href="#how-it-works">See how it works</Link></Button>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">Browser calls require microphone access and a configured voice service.</p>
      </div>
      <div id="how-it-works" className="mt-16 grid scroll-mt-20 gap-6 rounded-2xl border bg-card p-6 sm:grid-cols-3 sm:p-8">
        {[{ icon: AudioLines, title: "01 · Shape the conversation", text: "Set your assistant’s prompt, voice, and language." }, { icon: BookOpen, title: "02 · Add your knowledge", text: "Upload PDF or Word documents to provide context." }, { icon: Phone, title: "03 · Start talking", text: "Test in your browser, then connect a phone number." }].map(({ icon: Icon, title, text }) => <div key={title}><Icon className="mb-4 h-6 w-6 text-purple-400" aria-hidden="true" /><h2 className="font-medium">{title}</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p></div>)}
      </div>
    </section>
  );
}

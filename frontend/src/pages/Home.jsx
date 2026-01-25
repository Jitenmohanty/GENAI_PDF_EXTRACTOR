import { Link } from 'react-router-dom';
import { MessageSquare, Sparkles, Upload, Zap, Shield, ChevronRight } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

const Home = () => {
  return (
    <div className="space-y-24 py-12 md:py-20 overflow-hidden">
      {/* Hero Section */}
      <section className="relative text-center space-y-10 max-w-5xl mx-auto px-4">
        {/* Decorative background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-500/10 rounded-full blur-[120px] -z-10 pointer-events-none" />
        
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-sm font-medium animate-fade-in">
          <Sparkles className="w-4 h-4" />
          <span>New: RAG-powered extraction with multi-LLM</span>
        </div>

        <h1 className="text-6xl md:text-8xl font-black tracking-tight leading-[1.1]">
          Master Your <br />
          <span className="bg-gradient-to-r from-brand-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent italic">
            Knowledge Base
          </span>
        </h1>
        
        <p className="text-xl md:text-2xl text-slate-400 max-w-2xl mx-auto font-light leading-relaxed">
          Upload documents and chat with an AI that understands every word. 
          Powerful PDF extraction turned into actionable insights.
        </p>
        
        <div className="flex flex-wrap gap-6 justify-center pt-8">
          <Link to="/documents">
            <button className="bg-gradient-to-br from-brand-500 to-indigo-600 text-white font-bold py-4 px-10 rounded-2xl
                             shadow-[0_0_30px_rgba(139,92,246,0.4)] transition-all duration-300
                             hover:shadow-[0_0_50px_rgba(139,92,246,0.6)] hover:-translate-y-1 active:scale-95
                             flex items-center gap-2 text-lg">
              <Upload className="w-5 h-5" />
              Upload Documents
            </button>
          </Link>
          <Link to="/chat">
            <button className="bg-white/5 backdrop-blur-md border border-white/10 text-white font-bold py-4 px-10 rounded-2xl
                             transition-all duration-300 hover:bg-white/10 hover:-translate-y-1 active:scale-95
                             flex items-center gap-2 text-lg">
              <MessageSquare className="w-5 h-5" />
              Start Chatting
            </button>
          </Link>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="px-4">
        <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {[
            {
              title: "Easy Upload",
              desc: "Drag & drop PDF, TXT, or MD. Automatic extraction & smart chunking.",
              icon: Upload,
              color: "brand"
            },
            {
              title: "Smart Search",
              desc: "RAG-powered semantic search finds exactly what you need in seconds.",
              icon: Zap,
              color: "indigo"
            },
            {
              title: "Secure & Private",
              desc: "Your data is encrypted and processed with high-tier LLM providers.",
              icon: Shield,
              color: "purple"
            }
          ].map((feat, i) => (
            <div key={i} className="group relative p-8 rounded-3xl bg-slate-900/40 border border-slate-800/60 hover:border-brand-500/30 transition-all duration-500 overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10 -mr-6 -mt-6 group-hover:opacity-20 transition-opacity">
                <feat.icon className="w-32 h-32" />
              </div>
              <div className={`inline-flex p-4 rounded-2xl bg-${feat.color}-500/10 text-${feat.color}-500 mb-6 group-hover:scale-110 transition-transform duration-500`}>
                <feat.icon className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">{feat.title}</h3>
              <p className="text-slate-400 leading-relaxed text-lg">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="px-4 relative">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-brand-600/5 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" />
        
        <div className="max-w-7xl mx-auto rounded-[3rem] p-12 md:p-20 bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm relative z-10">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl md:text-5xl font-black text-white">How It Works</h2>
            <p className="text-slate-400 text-lg max-w-xl mx-auto">Three simple steps to unlock your document's power.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-20">
            {[
              { n: '1', t: "Upload", d: "Drop your files. We extract text and build a semantic index for instant retrieval." },
              { n: '2', t: "Process", d: "Your data is chunked and stored securely using vector embeddings for deep context." },
              { n: '3', t: "Chat", d: "Ask questions in natural language. Get cited answers directly from your library." }
            ].map((step, i) => (
              <div key={i} className="flex flex-col items-center text-center space-y-6">
                <div className="flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 text-white text-2xl font-black shadow-lg">
                  {step.n}
                </div>
                <h3 className="text-2xl font-bold text-white tracking-tight">{step.t}</h3>
                <p className="text-slate-400 text-lg leading-relaxed font-light">{step.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="text-center px-4">
        <div className="max-w-4xl mx-auto py-20 px-8 rounded-[2.5rem] bg-gradient-to-br from-brand-600 to-indigo-700 shadow-2xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-[80px] group-hover:bg-white/20 transition-all duration-700" />
          
          <h2 className="text-4xl md:text-6xl font-black text-white mb-8 leading-tight">Ready to unlock <br />your insights?</h2>
          <Link to="/documents">
            <button className="bg-white text-brand-700 font-black py-5 px-12 rounded-2xl text-xl
                             shadow-xl transition-all duration-300 hover:shadow-2xl hover:scale-105 active:scale-95
                             flex items-center gap-3 mx-auto">
              Get Started Now
              <ChevronRight className="w-6 h-6" />
            </button>
          </Link>
        </div>
      </section>

      {/* Social proof / stats footer area */}
      <footer className="max-w-7xl mx-auto px-4 py-20 border-t border-slate-800/50">
        <div className="flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-500 rounded-lg">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-black text-white uppercase tracking-tighter">AI Knowledge Base</span>
          </div>
          <p className="text-slate-500 font-medium">© 2026 AI Knowledge Base Assistant. Built for the future of RAG.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;

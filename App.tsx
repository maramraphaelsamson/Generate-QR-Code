
import React, { useState, useRef, useEffect } from 'react';
import { 
  Download, 
  Copy, 
  Link as LinkIcon, 
  Settings2, 
  Palette, 
  History as HistoryIcon,
  CheckCircle2,
  QrCode,
  Globe,
  Trash2
} from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';

// --- Types ---
interface QRHistory {
  id: string;
  url: string;
  date: string;
  color: string;
}

// --- Components ---

const Header = () => (
  <header className="flex items-center justify-center py-8 px-4 max-w-7xl mx-auto w-full border-b border-slate-100">
    <div className="flex items-center gap-3">
      <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-100">
        <QrCode size={24} />
      </div>
      <h1 className="text-xl font-bold text-slate-900 tracking-tight">QR<span className="text-indigo-600">Pro</span></h1>
    </div>
  </header>
);

const Footer = () => (
  <footer className="mt-12 py-8 px-4 text-center text-slate-400 text-sm">
    <div className="max-w-7xl mx-auto">
      <p>© 2025 QR Pro. A simple utility for everyone.</p>
    </div>
  </footer>
);

export default function App() {
  const [url, setUrl] = useState('https://google.com');
  const [color, setColor] = useState('#0f172a');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [size, setSize] = useState(512);
  const [includeMargin, setIncludeMargin] = useState(true);
  const [history, setHistory] = useState<QRHistory[]>([]);
  const [copied, setCopied] = useState(false);
  const qrRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('qr_history');
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  }, []);

  const addToHistory = (newUrl: string) => {
    if (!newUrl.trim()) return;
    const item: QRHistory = {
      id: Date.now().toString(),
      url: newUrl,
      date: new Date().toLocaleDateString(),
      color: color,
    };
    const updated = [item, ...history.filter(h => h.url !== newUrl).slice(0, 4)];
    setHistory(updated);
    localStorage.setItem('qr_history', JSON.stringify(updated));
  };

  const handleDownload = () => {
    const canvas = document.querySelector('canvas') as HTMLCanvasElement;
    if (!canvas) return;

    const downloadUrl = canvas.toDataURL('image/png', 1.0);
    const link = document.createElement('a');
    link.download = `qr-code-${Date.now()}.png`;
    link.href = downloadUrl;
    link.click();
    
    if (url) addToHistory(url);
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('qr_history');
  };

  const copyUrl = () => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50/50">
      <Header />

      <main className="flex-grow max-w-4xl mx-auto px-4 w-full pt-12">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Generate QR Code</h2>
          <p className="text-slate-500">Paste your link and download your code instantly.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          
          {/* Settings Section */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <label className="block text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                <LinkIcon size={16} className="text-indigo-600" /> Target URL
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full p-4 pr-12 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all font-medium text-slate-800"
                />
                <button 
                  onClick={copyUrl}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                >
                  {copied ? <CheckCircle2 size={20} className="text-emerald-500" /> : <Copy size={20} />}
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Settings2 size={16} className="text-indigo-600" /> Customize Style
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Color</label>
                  <div className="flex items-center gap-3">
                    <input 
                      type="color" 
                      value={color} 
                      onChange={(e) => setColor(e.target.value)}
                      className="w-10 h-10 rounded-lg cursor-pointer border-none bg-transparent"
                    />
                    <span className="text-xs font-mono text-slate-500 uppercase">{color}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Margin</label>
                  <div className="flex items-center h-10">
                    <button
                      onClick={() => setIncludeMargin(!includeMargin)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${includeMargin ? 'bg-indigo-600' : 'bg-slate-200'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${includeMargin ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Resolution</label>
                  <span className="text-xs font-bold text-indigo-600">{size}px</span>
                </div>
                <input
                  type="range"
                  min="256"
                  max="1024"
                  step="128"
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>
            </div>

            {history.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <HistoryIcon size={16} className="text-indigo-600" /> Recent
                  </div>
                  <button onClick={clearHistory} className="text-slate-400 hover:text-red-500">
                    <Trash2 size={16} />
                  </button>
                </div>
                <div className="space-y-2">
                  {history.map((item) => (
                    <button 
                      key={item.id} 
                      onClick={() => setUrl(item.url)}
                      className="w-full flex items-center gap-3 p-3 text-left rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100"
                    >
                      <Globe size={14} className="text-slate-400" />
                      <span className="text-sm font-medium text-slate-600 truncate flex-grow">{item.url}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Preview Section */}
          <div className="bg-slate-900 rounded-3xl p-8 shadow-xl text-center md:sticky md:top-8">
            <div className="bg-white p-6 rounded-2xl inline-block shadow-inner mb-8">
              <QRCodeCanvas
                value={url || 'https://google.com'}
                size={240}
                bgColor={bgColor}
                fgColor={color}
                level="H"
                includeMargin={includeMargin}
              />
            </div>

            <button
              onClick={handleDownload}
              className="w-full bg-white text-slate-900 font-bold py-4 rounded-xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              <Download size={20} />
              Download Image
            </button>
            <p className="mt-4 text-xs text-slate-500">High-resolution PNG format</p>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}

import { useState, useRef } from 'react';
import { Upload, SlidersHorizontal, Image as ImageIcon, RotateCw } from 'lucide-react';
import { AsciiRenderer } from './components/AsciiRenderer';

function App() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [speed, setSpeed] = useState<number>(30); // 0 to 100
  const [resolution, setResolution] = useState<number>(50); // 10 to 100
  const [threshold, setThreshold] = useState<number>(50); // 0 to 100
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'image/png') {
      setImageFile(file);
    } else {
      alert("Please upload a valid PNG file.");
    }
  };

  return (
    <div className="min-h-screen bg-black text-[#00ff41] p-4 md:p-8 font-mono flex flex-col items-center">

      {/* Header */}
      <header className="w-full max-w-6xl mb-8 flex items-center justify-between border-b border-[#00ff41]/30 pb-4">
        <div className="flex items-center gap-3">
          <RotateCw className="w-8 h-8 animate-[spin_5s_linear_infinite]" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">ASCII_SPINNER_</h1>
            <p className="text-[#00aa2b] text-sm">STATIC MOTION ART GENERATOR</p>
          </div>
        </div>

        <div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2 bg-[#00ff41]/10 border border-[#00ff41]/50 hover:bg-[#00ff41]/20 transition-all rounded font-bold"
          >
            <Upload className="w-4 h-4" />
            UPLOAD PNG
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".png"
            className="hidden"
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1">

        {/* Controls Sidebar */}
        <div className="col-span-1 border border-[#00aa2b]/30 p-6 rounded bg-[#0a0a0a] h-fit">
          <div className="flex items-center gap-2 mb-6 text-xl border-b border-[#00aa2b]/30 pb-2">
            <SlidersHorizontal className="w-5 h-5" />
            <h2>PARAMETERS</h2>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <label>SPIN_SPEED</label>
                <span>{speed}%</span>
              </div>
              <input
                type="range"
                min="0" max="100"
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="w-full accent-[#00ff41] bg-[#004411] appearance-none h-1.5 rounded cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <label>RESOLUTION (CHARS)</label>
                <span>{resolution}</span>
              </div>
              <input
                type="range"
                min="20" max="150"
                value={resolution}
                onChange={(e) => setResolution(Number(e.target.value))}
                className="w-full accent-[#00ff41] bg-[#004411] appearance-none h-1.5 rounded cursor-pointer"
              />
              <p className="text-xs text-[#00aa2b]">Higher = More detail, smaller text</p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <label>BRIGHTNESS_TWEAK</label>
                <span>{threshold}</span>
              </div>
              <input
                type="range"
                min="0" max="100"
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="w-full accent-[#00ff41] bg-[#004411] appearance-none h-1.5 rounded cursor-pointer"
              />
            </div>

            <div className="pt-6 border-t border-[#00aa2b]/30 text-xs text-[#00aa2b]/60">
              <p>STATUS: {imageFile ? 'FILE_LOADED' : 'AWAITING_INPUT'}</p>
              {imageFile && <p className="truncate mt-1">FILE: {imageFile.name}</p>}
            </div>
          </div>
        </div>

        {/* Art Display Area */}
        <div className="col-span-1 lg:col-span-3 border border-[#00ff41] p-1 rounded bg-[#0a0a0a] min-h-[500px] flex flex-col relative">
          <div className="absolute top-2 left-3 bg-black px-2 text-xs border border-[#00ff41] text-[#00ff41]">
            OUTPUT_TERMINAL
          </div>

          <div className="flex-1 w-full flex items-center justify-center p-4">
            {imageFile ? (
              <AsciiRenderer
                imageFile={imageFile}
                speed={speed}
                resolution={resolution}
                threshold={threshold}
              />
            ) : (
              <div className="flex flex-col items-center gap-4 text-[#00aa2b]/50">
                <ImageIcon className="w-16 h-16 opacity-50" />
                <p className="tracking-widest">NO_DATA_STREAM</p>
              </div>
            )}
          </div>
        </div>
      </main>

    </div>
  );
}

export default App;


import React, { useState, useRef, useCallback } from 'react';
import Header from './components/Header';
import HighlightText from './components/HighlightText';
import { analyzeTextOrImage } from './services/openRouterService';
import { AnalysisResult, InputMode, ErrorItem } from './types';

const App: React.FC = () => {
  const [inputMode, setInputMode] = useState<InputMode>('text');
  const [textInput, setTextInput] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [selectedErrorId, setSelectedErrorId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setInputMode('image');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    setResult(null);
    setSelectedErrorId(null);

    try {
      const data = await analyzeTextOrImage(
        inputMode === 'image' ? imagePreview! : textInput,
        inputMode
      );
      setResult(data);
    } catch (err) {
      console.error(err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to analyze the content.';
      
      // Provide more helpful error messages
      let userMessage = errorMessage;
      if (errorMessage.includes('API key is not set')) {
        userMessage = 'OpenRouter API key is missing. Please set OPENROUTER_API_KEY in your .env file.';
      } else if (errorMessage.includes('Invalid OpenRouter API key')) {
        userMessage = 'Invalid API key. Please check your OPENROUTER_API_KEY in the .env file and verify it at https://openrouter.ai/keys';
      } else if (errorMessage.includes('Insufficient credits')) {
        userMessage = 'Insufficient credits. Please add credits to your OpenRouter account at https://openrouter.ai/credits';
      } else if (errorMessage.includes('Rate limit')) {
        userMessage = 'Rate limit exceeded. Please wait a moment and try again, or upgrade your OpenRouter plan.';
      } else if (errorMessage.includes('timeout')) {
        userMessage = 'Analysis is taking too long. Please try again with a smaller image or shorter text.';
      } else if (errorMessage.includes('Network error')) {
        userMessage = 'Network error. Please check your internet connection and try again.';
      }
      
      setErrorMsg(userMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setTextInput('');
    setImagePreview(null);
    setResult(null);
    setSelectedErrorId(null);
    setErrorMsg(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-slate-50">
      <Header />

      <main className="flex-1 max-w-6xl mx-auto w-full p-4 md:p-8 space-y-8">
        {/* Intro Section */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            Perfect Your Writing
          </h2>
          <p className="text-slate-600 text-lg">
            Upload handwriting or paste text in <span className="font-semibold text-indigo-600">English</span> or <span className="font-semibold text-indigo-600">Chinese</span>.
            We use advanced AI to detect errors and suggest improvements.
          </p>
        </div>

        {/* Input Control Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Input */}
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            <div className="flex border-b border-slate-200">
              <button
                onClick={() => setInputMode('text')}
                className={`flex-1 py-4 text-sm font-semibold transition-colors ${inputMode === 'text' ? 'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Text Input
              </button>
              <button
                onClick={() => setInputMode('image')}
                className={`flex-1 py-4 text-sm font-semibold transition-colors ${inputMode === 'image' ? 'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Upload Image
              </button>
            </div>

            <div className="p-6 flex-1 flex flex-col min-h-[300px]">
              {inputMode === 'text' ? (
                <textarea
                  className="w-full flex-1 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none text-slate-800 text-lg"
                  placeholder="Paste your Chinese or English text here..."
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                />
              ) : (
                <div className="w-full flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer relative overflow-hidden"
                     onClick={() => fileInputRef.current?.click()}>
                  {imagePreview ? (
                    <img src={imagePreview} alt="Handwriting" className="max-h-full object-contain p-2" />
                  ) : (
                    <div className="text-center space-y-2 pointer-events-none">
                      <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm border border-slate-200">
                        <svg className="w-6 h-6 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                      </div>
                      <p className="text-sm font-medium text-slate-700">Drop handwriting image or click to upload</p>
                      <p className="text-xs text-slate-400 uppercase tracking-wider">PNG, JPG up to 10MB</p>
                    </div>
                  )}
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                </div>
              )}

              <div className="mt-6 flex gap-3">
                <button
                  disabled={isLoading || (inputMode === 'text' ? !textInput : !imagePreview)}
                  onClick={handleAnalyze}
                  className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 disabled:bg-slate-300 disabled:shadow-none transition-all flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Analyzing...
                    </>
                  ) : (
                    'Run Analysis'
                  )}
                </button>
                <button
                  onClick={reset}
                  className="px-6 py-3 border border-slate-200 text-slate-600 font-semibold rounded-xl hover:bg-slate-50 transition-all"
                >
                  Reset
                </button>
              </div>
            </div>
          </section>

          {/* Right: Results or Instructions */}
          <section className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-bold text-slate-800">Analysis Results</h3>
              {result && (
                <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-md tracking-wider ${result.language === 'chinese' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                  {result.language}
                </span>
              )}
            </div>

            <div className="flex-1 p-6 space-y-6 overflow-y-auto max-h-[600px]">
              {errorMsg && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm flex gap-3 items-start">
                  <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {errorMsg}
                </div>
              )}

              {result ? (
                <>
                  <div className="space-y-3">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Corrected Text View</p>
                    <div className="p-5 bg-slate-50 rounded-xl border border-slate-100">
                      <HighlightText
                        text={result.transcribedText}
                        errors={result.errors}
                        selectedErrorId={selectedErrorId}
                        onSelectError={(idx) => setSelectedErrorId(idx)}
                      />
                    </div>
                  </div>

                  {/* Errors List */}
                  <div className="space-y-4">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Error Details ({result.errors.length})</p>
                    {result.errors.length === 0 ? (
                      <div className="p-8 text-center bg-green-50 border border-green-100 rounded-xl">
                        <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
                          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <p className="font-bold text-green-800">Perfect Writing!</p>
                        <p className="text-sm text-green-600">No spelling or grammar errors were found.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {result.errors.map((error, idx) => (
                          <div
                            key={idx}
                            onClick={() => setSelectedErrorId(idx)}
                            className={`p-4 rounded-xl border transition-all cursor-pointer ${selectedErrorId === idx ? 'bg-indigo-50 border-indigo-200 ring-2 ring-indigo-100' : 'bg-white border-slate-100 hover:border-slate-200'}`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-red-500"></span>
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{error.type}</span>
                              </div>
                              <span className="text-xs font-medium text-slate-400">Position: {error.startIndex}</span>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-3">
                              <span className="text-red-600 font-medium line-through decoration-red-300">{error.original}</span>
                              <svg className="w-4 h-4 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                              </svg>
                              <span className="text-green-600 font-bold px-2 py-0.5 bg-green-50 rounded-md">{error.suggestion}</span>
                            </div>
                            <p className="text-sm text-slate-600 leading-relaxed italic border-l-2 border-slate-100 pl-3">
                              {error.explanation}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Feedback */}
                  <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100">
                    <p className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">Expert Feedback</p>
                    <p className="text-sm text-indigo-900 leading-relaxed font-medium">
                      {result.overallFeedback}
                    </p>
                  </div>
                </>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-40 py-20">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
                    <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-bold text-slate-800">Ready to Analyze</p>
                    <p className="text-sm text-slate-500">Provide an input on the left and run analysis to see detailed corrections here.</p>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      <footer className="w-full bg-white border-t border-slate-200 py-8">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} InkCorrect AI. Powered by OpenRouter.
          </p>
          <div className="flex items-center gap-6">
            <a href="#" className="text-xs font-bold text-slate-400 hover:text-slate-600 uppercase tracking-widest">Privacy Policy</a>
            <a href="#" className="text-xs font-bold text-slate-400 hover:text-slate-600 uppercase tracking-widest">Terms of Service</a>
            <a href="#" className="text-xs font-bold text-slate-400 hover:text-slate-600 uppercase tracking-widest">Help Center</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;

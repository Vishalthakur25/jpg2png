'use client';

import { useState } from 'react';
import Navbar from '@/components/user/Navbar';
import FileUpload from '@/components/common/FileUpload';
import { motion, AnimatePresence } from 'framer-motion';
import CreditExhaustedModal from '@/components/modals/CreditExhaustedModal';

export default function ResizePage() {
    const [files, setFiles] = useState<File[]>([]);
    const [width, setWidth] = useState<number | ''>('');
    const [height, setHeight] = useState<number | ''>('');
    const [processing, setProcessing] = useState(false);
    const [result, setResult] = useState<{ url: string } | null>(null);
    const [isOverlayOpen, setIsOverlayOpen] = useState(false);
    const [showCreditModal, setShowCreditModal] = useState(false);

    const handleResize = async () => {
        if (files.length === 0 || (!width && !height)) return;

        setProcessing(true);
        const formData = new FormData();
        formData.append('image', files[0]);
        if (width) formData.append('width', width.toString());
        if (height) formData.append('height', height.toString());

        try {
            const res = await fetch('/api/process/resize', {
                method: 'POST',
                body: formData,
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({}));

                // Check if error is due to insufficient credits
                if (res.status === 402) {
                    setShowCreditModal(true);
                    throw new Error('Insufficient credits');
                }

                throw new Error(errorData.error || 'Failed to process image');
            }

            const blob = await res.blob();
            const downloadUrl = URL.createObjectURL(blob);
            setResult({ url: downloadUrl });
        } catch (error: any) {
            console.error(error);
            // Don't alert if it's the credit error, as the modal will show
            if (error.message !== 'Insufficient credits') {
                alert(error.message || 'Error processing image');
            }
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 font-sans">
            <CreditExhaustedModal
                isOpen={showCreditModal}
                onClose={() => setShowCreditModal(false)}
            />

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 mt-6">
                <div className="max-w-4xl mx-auto mb-16 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <h1 className="text-5xl md:text-6xl font-medium  mb-8 tracking-tighter leading-[1.1] text-slate-200">
                            Resize <span className="text-[#00d4ff]">IMAGE</span>
                        </h1>
                        <p className="text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
                            Change image dimensions by defining new height and width pixels.
                        </p>
                    </motion.div>
                </div>

                <AnimatePresence mode="wait">
                    {!result ? (
                        <motion.div
                            key="selection"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.05 }}
                            className="max-w-4xl mx-auto"
                        >
                            <div className="bg-slate-900 p-2 rounded-[2.5rem] shadow-[0_20px_50px_rgb(0,0,0,0.05)] border border-slate-800 mb-12">
                                <FileUpload onFilesSelected={setFiles} maxFiles={1} title="Select Image to Resize" />
                            </div>

                            {files.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="max-w-2xl mx-auto bg-slate-900 p-10 rounded-[2.5rem] shadow-[0_20px_40px_rgb(0,0,0,0.04)] border border-slate-800"
                                >
                                    <div className="grid grid-cols-2 gap-6 mb-8">
                                        <div className="space-y-2 group">
                                            <label className="text-xs font-black uppercase text-slate-400 tracking-wider group-focus-within:text-blue-600 transition-colors">Width</label>
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    placeholder="Auto"
                                                    value={width}
                                                    onChange={(e) => setWidth(e.target.value ? parseInt(e.target.value) : '')}
                                                    className="w-full px-5 py-4 bg-slate-950 border border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-bold text-slate-300 placeholder:text-slate-300"
                                                />
                                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium pointer-events-none">px</span>
                                            </div>
                                        </div>
                                        <div className="space-y-2 group">
                                            <label className="text-xs font-black uppercase text-slate-400 tracking-wider group-focus-within:text-blue-600 transition-colors">Height</label>
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    placeholder="Auto"
                                                    value={height}
                                                    onChange={(e) => setHeight(e.target.value ? parseInt(e.target.value) : '')}
                                                    className="w-full px-5 py-4 bg-slate-950 border border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-bold text-slate-300 placeholder:text-slate-300"
                                                />
                                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium pointer-events-none">px</span>
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleResize}
                                        disabled={processing || (!width && !height)}
                                        className="w-full py-5 text-white font-black text-xl rounded-2xl bg-[#00d4ff] shadow-[0_10px_30px_rgb(37,99,235,0.3)] hover:shadow-[0_20px_40px_rgb(37,99,235,0.5)] transition-all bg-[#00d4ff] hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {processing ? (
                                            <span className="flex items-center justify-center space-x-2">
                                                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                                <span>Resizing...</span>
                                            </span>
                                        ) : 'Resize IMAGE'}
                                    </button>
                                </motion.div>
                            )}
                        </motion.div>
                    ) : (
                        <motion.div
                            key="result"
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="max-w-2xl mx-auto text-center"
                        >
                            <div className="bg-slate-900 p-12 rounded-[3rem] shadow-[0_30px_60px_rgb(0,0,0,0.05)] border border-slate-800 mb-8">
                                <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-3xl flex items-center justify-center text-4xl mx-auto mb-8 shadow-sm rotate-6">
                                    📐
                                </div>
                                <h2 className="text-3xl font-black text-white mb-8 tracking-tight">Image has been resized!</h2>
                                <div className="mb-8 p-4 bg-slate-950 rounded-3xl border border-slate-800 flex items-center justify-center">
                                    <img
                                        src={result.url}
                                        alt="Resized preview"
                                        onClick={() => setIsOverlayOpen(true)}
                                        className="max-h-[400px] w-auto h-auto object-contain rounded-2xl shadow-sm cursor-zoom-in hover:opacity-90 transition-opacity"
                                    />
                                </div>
                                <a
                                    href={result.url}
                                    download={`resized_${files[0].name}`}
                                    className="block w-full py-5 bg-[#00d4ff] text-white font-black text-xl rounded-2xl bg-[#00d4ff] shadow-[0_10px_30px_rgb(37,99,235,0.3)] hover:shadow-[0_20px_40px_rgb(37,99,235,0.5)] transition-all hover:-translate-y-1"
                                >
                                    Download resized IMAGE
                                </a>
                            </div>
                            <button
                                onClick={() => { setResult(null); setFiles([]); }}
                                className="px-8 py-4 text-slate-400 font-bold hover:text-blue-600 hover:bg-blue-50 rounded-2xl transition-all"
                            >
                                ← Resize another image
                            </button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>

            {/* Image Overlay Modal */}
            <AnimatePresence>
                {isOverlayOpen && result && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsOverlayOpen(false)}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 cursor-zoom-out"
                    >
                        <motion.img
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            src={result.url}
                            alt="Full size preview"
                            className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                        />
                        <button
                            onClick={() => setIsOverlayOpen(false)}
                            className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors bg-black/50 rounded-full p-2"
                        >
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

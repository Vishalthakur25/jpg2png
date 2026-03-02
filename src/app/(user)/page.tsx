'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/user/Navbar';

interface Tool {
  title: string;
  description: string;
  icon: string;
  href: string;
  color: string;
  category: 'optimize' | 'create' | 'edit' | 'convert' | 'security';
}

const tools: Tool[] = [
  {
    title: 'Compress IMAGE',
    description: 'Compress JPG, PNG, SVG, and GIF with the best quality and compression.',
    icon: '🗜️',
    href: '/compress',
    color: 'bg-blue-500',
    category: 'optimize',
  },
  {
    title: 'Resize IMAGE',
    description: 'Define your dimensions, by pixels or percentage, and resize your JPG, PNG, SVG and GIF images.',
    icon: '📏',
    href: '/resize',
    color: 'bg-indigo-500',
    category: 'edit',
  },
  {
    title: 'Crop IMAGE',
    description: 'Crop JPG, PNG, or GIF with ease; choose pixels to specify your rectangle or use our visual editor.',
    icon: '✂️',
    href: '/crop',
    color: 'bg-purple-500',
    category: 'edit',
  },
  {
    title: 'Convert format',
    description: 'Convert JPG, PNG, WebP, AVIF and GIF images in bulk with ease.',
    icon: '🔄',
    href: '/convert',
    color: 'bg-pink-500',
    category: 'convert',
  },
  {
    title: 'Rotate IMAGE',
    description: 'Rotate your photos and images in bulk. Rotate only horizontal or vertical images at the same time!',
    icon: '🔃',
    href: '/rotate',
    color: 'bg-orange-500',
    category: 'edit',
  },
  {
    title: 'Merge IMAGE',
    description: 'Combine multiple images into one horizontally or vertically.',
    icon: '🧩',
    href: '/merge',
    color: 'bg-green-500',
    category: 'create',
  },
  {
    title: 'Add Watermark',
    description: 'Stamp an image or text over your images in seconds. Choose typography, transparency and position.',
    icon: '🏷️',
    href: '/watermark',
    color: 'bg-red-500',
    category: 'security',
  },
  {
    title: 'Batch IMAGE',
    description: 'Compress and optimize multiple images at once and download them in a single ZIP file.',
    icon: '📦',
    href: '/batch',
    color: 'bg-slate-700',
    category: 'optimize',
  },
];

export default function Home() {
  const [filter, setFilter] = useState('all');

  const filteredTools = filter === 'all'
    ? tools
    : tools.filter(tool => tool.category === filter);

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'optimize', label: 'Optimize' },
    { id: 'create', label: 'Create' },
    { id: 'edit', label: 'Edit' },
    { id: 'convert', label: 'Convert' },
    { id: 'security', label: 'Security' },
  ];

  return (
    <div className="min-h-screen bg-slate-900 font-sans">


      <section style={{ backgroundImage: "url(/images/background.svg)" }}>
        <div className="w-full px-5 max-w-[1600px] mx-auto py-20 text-center mt-6" >
          <div className="mb-12 max-w-6xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-medium  mb-8 tracking-tighter leading-[1.1] text-white">
              Every tool you need to <span className="relative inline-block text-yellow-500">
                EDIT IMAGES
                <svg className="absolute w-full h-3 -bottom-1 left-0 text-yellow-500 -z-10" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0 5 Q 50 10 100 5 L 100 10 L 0 10 Z" fill="currentColor" />
                </svg>
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-400 max-w-2xl mx-auto leading-relaxed mb-10">
              JPG2PNG is your 100% FREE online image editor.
              Compress, resize, crop, and convert images with ease.
            </p>

            {/* Filter Tabs */}
            <div className="flex flex-wrap justify-center gap-3 mb-12">
              {filters.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  className={`px-6 py-2.5 rounded-full font-medium transition-all duration-300 text-sm md:text-base ${filter === f.id
                    ? 'bg-[#00d4ff] text-slate-900 shadow-lg scale-105'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:scale-105'
                    }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredTools.map((tool) => (
              <Link
                key={tool.title}
                href={tool.href}
                className="group bg-slate-800 p-8 rounded-3xl border border-slate-700 hover:border-[#00d4ff] hover:shadow-lg transition-all duration-300 flex flex-col items-start text-left h-full"
              >
                <div className={`w-14 h-14 ${tool.color} rounded-xl flex items-center justify-center text-2xl mb-6 group-hover:scale-105 transition-transform duration-300 text-white`}>
                  {tool.icon}
                </div>
                <h3 className="text-[24px] font-semibold text-white mb-3 group-hover:text-yellow-500 transition-colors">
                  {tool.title}
                </h3>
                <p className="text-slate-300 font-medium text-[13px] leading-relaxed">
                  {tool.description}
                </p>
              </Link>
            ))}
          </div>
        </div>




      </section>



    </div>
  );
}

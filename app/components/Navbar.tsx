"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  const isActive = (path: string) => {
    if (path === "/" && pathname === "/") return true;
    if (path !== "/" && pathname?.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/80 backdrop-blur-md shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl overflow-hidden bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-md shadow-indigo-200 group-hover:scale-105 transition-transform">
              <Image 
                src="https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExZjdsY2NzZmk3cDlmZzh1c3ZsN2JoMTk0NWF3aGk5dm1vZW52NW51MCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/ZNN22ebrggmRvYzEqE/giphy.gif"
                alt="Agnos Care Portal Animation"
                width={36}
                height={36}
                unoptimized
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-extrabold text-gray-950 tracking-tight leading-none">
                AGNOS
              </span>
              <span className="text-[10px] font-bold text-indigo-600 tracking-wider uppercase mt-0.5">
                Care Portal
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 font-semibold text-sm">
            
            <Link
              href="/Patient_Form"
              className={`px-4 py-2 rounded-lg transition-all duration-200 flex items-center gap-2 ${
                isActive("/Patient_Form")
                  ? "bg-blue-50 text-blue-600 font-bold"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-950"
              }`}
            >
              Patient Form
            </Link>

            <Link
              href="/Staff_View"
              className={`px-4 py-2 rounded-lg transition-all duration-200 flex items-center gap-2 ${
                isActive("/Staff_View")
                  ? "bg-indigo-50 text-indigo-600 font-bold"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-950"
              }`}
            >
              Staff View
            </Link>

          </div>

        </div>
      </div>
    </nav>
  );
}
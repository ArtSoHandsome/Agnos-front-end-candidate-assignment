"use client";

import React from "react";
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col justify-center items-center p-4">
      <div className="max-w-3xl w-full text-center space-y-8 bg-white p-8 md:p-12 rounded-2xl shadow-xl border border-indigo-50">
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-extrabold text-gray-950 tracking-tight">
            Agnos Candidate <span className="text-indigo-600">Assignment</span>
          </h1>
          <p className="text-sm text-gray-500 font-normal">
            Please select your access point below to proceed.
          </p>
        </div>

        <hr className="border-gray-200" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto">
          <Link 
            href="/Patient_Form"
            className="group p-5 bg-white border-2 border-gray-100 hover:border-blue-500 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 text-left flex items-center gap-4"
          >
            <div className="relative flex items-center justify-center w-12 h-12 rounded-xl bg-blue-50 group-hover:bg-blue-600 transition-colors duration-200 shrink-0">
              <span className="absolute inline-flex h-full w-full rounded-xl bg-blue-400 opacity-0 group-hover:animate-ping group-hover:opacity-30"></span>
              
              {/* รูปทรงจุดคู่มินิมอลภายในกล่อง */}
              <div className="flex flex-col gap-1.5 z-10">
                <div className="w-4 h-1 rounded-sm bg-blue-600 group-hover:bg-white transition-colors"></div>
                <div className="w-3 h-1 rounded-sm bg-blue-400 group-hover:bg-blue-200 transition-colors"></div>
              </div>
            </div>

            <div>
              <h2 className="text-base font-bold text-gray-950 group-hover:text-blue-600 transition-colors duration-200">
                Patient Registration Form
              </h2>
              <p className="text-xs text-gray-400 font-normal mt-0.5">
                Fill in info with real-time updates.
              </p>
            </div>
          </Link>

          <Link 
            href="/Staff_View"
            className="group p-5 bg-white border-2 border-gray-200 hover:border-indigo-500 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 text-left flex items-center gap-4"
          >
            <div className="relative flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-50 group-hover:bg-indigo-600 transition-colors duration-200 shrink-0">
              <span className="absolute inline-flex h-full w-full rounded-xl bg-indigo-400 opacity-20 animate-pulse"></span>
              <span className="absolute inline-flex h-full w-full rounded-xl bg-indigo-400 opacity-0 group-hover:animate-ping group-hover:opacity-30"></span>

              <div className="flex items-end gap-1 z-10 h-4">
                <div className="w-1 h-2 rounded-sm bg-indigo-400 group-hover:bg-indigo-200 transition-colors"></div>
                <div className="w-1 h-4 rounded-sm bg-indigo-600 group-hover:bg-white transition-colors"></div>
                <div className="w-1 h-3 rounded-sm bg-indigo-500 group-hover:bg-indigo-100 transition-colors"></div>
              </div>
            </div>

            <div>
              <h2 className="text-base font-bold text-gray-950 group-hover:text-indigo-600 transition-colors duration-200">
                Staff Monitoring Dashboard
              </h2>
              <p className="text-xs text-gray-400 font-normal mt-0.5">
                Track live status updates instantly.
              </p>
            </div>
          </Link>

        </div>

        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
          Create by Assadawut Intawin
        </div>
      </div>
    </main>
  );
}
"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "../supabase";

interface PatientRecord {
  id: number;
  created_at: string;
  payload: {
    status: "filling" | "submitted" | "inactive";
    data: {
      firstName?: string;
      lastName?: string;
      phoneNumber?: string;
      email?: string;
      preferredLanguage?: string;
    };
  };
}

export default function StaffView() {
  const [patients, setPatients] = useState<PatientRecord[]>([]);

  useEffect(() => {
    // 1. โหลดข้อมูลเริ่มต้น
    const fetchInitialPatients = async () => {
      const { data, error } = await supabase
        .from("patients")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        setPatients(data as PatientRecord[]);
      }
    };

    fetchInitialPatients();

    // 2. ดักจับการพิมพ์ผ่านท่อหลัก
    const dbChannel = supabase
      .channel("schema-db-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "patients" },
        (payload) => {
          const eventType = payload.eventType;
          const newRecord = payload.new as PatientRecord;

          setPatients((prev) => {
            if (eventType === "INSERT") return [newRecord, ...prev];
            if (eventType === "UPDATE") return prev.map((p) => (p.id === newRecord.id ? newRecord : p));
            return prev;
          });
        }
      )
      .subscribe();

    // 3. 👁️ เปิดท่อ Presence ดักจับการปิดแท็บ (ชื่อห้อง "form-presence" ตรงกับผู้ป่วย)
    const presenceChannel = supabase.channel("form-presence");
    
    presenceChannel
      .on("presence", { event: "leave" }, (payload) => {
        const leftId = payload.leftPresences?.[0]?.patient_id;
        if (!leftId) return;

        // เช็กสถานะก่อนเพื่อไม่ให้ไปทับคนที่กดส่งฟอร์มสำเร็จไปแล้ว
        setPatients((prev) => {
          const currentPatient = prev.find(p => p.id === leftId);
          if (currentPatient && currentPatient.payload.status === "filling") {
            // สั่งอัปเดตฐานข้อมูลให้เป็น inactive เดี๋ยวท่อ dbChannel ด้านบนจะรับรู้แล้ววาดหน้าจอใหม่เอง!
            supabase
              .from("patients")
              .update({
                payload: { status: "inactive", data: currentPatient.payload.data }
              })
              .eq("id", leftId)
              .then(); 
          }
          return prev;
        });
      })
      .subscribe();

    return () => {
      supabase.removeChannel(dbChannel);
      supabase.removeChannel(presenceChannel);
    };
  }, []);

  const getStatusBadge = (status: "filling" | "submitted" | "inactive") => {
    switch (status) {
      case "submitted":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-200 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-green-500"></span>
            Submitted
          </span>
        );
      case "filling":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
            Actively filling in
          </span>
        );
      case "inactive":
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-500 border border-gray-200 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-gray-400"></span>
            Inactive
          </span>
        );
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        <div className="mb-8 flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Staff Monitoring Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">Real-time status tracking of active patient form registrations</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
            <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Live Connection Status</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 border-b border-gray-200 text-gray-700 text-xs font-bold uppercase tracking-wider">
                  <th className="py-4 px-6">Patient ID</th>
                  <th className="py-4 px-6">Live Status</th>
                  <th className="py-4 px-6">Current Name Input</th>
                  <th className="py-4 px-6">Contact Info</th>
                  <th className="py-4 px-6">Lang Preference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm font-normal text-gray-900">
                {patients.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-gray-400 font-medium">
                      No patient registration activity at the moment.
                    </td>
                  </tr>
                ) : (
                  patients.map((patient) => {
                    const info = patient.payload.data;
                    const status = patient.payload.status;
                    return (
                      <tr 
                        key={patient.id} 
                        className={`transition-colors duration-200 ${
                          status === "filling" ? "bg-blue-50/40 hover:bg-blue-50/80" : "hover:bg-gray-50"
                        }`}
                      >
                        <td className="py-4 px-6 font-mono text-xs font-bold text-gray-500">
                          #{patient.id}
                        </td>
                        <td className="py-4 px-6">
                          {getStatusBadge(status)}
                        </td>
                        <td className="py-4 px-6 font-medium">
                          {info?.firstName || info?.lastName ? (
                            `${info.firstName || ""} ${info.lastName || ""}`
                          ) : (
                            <span className="text-gray-400 italic text-xs">Waiting for type...</span>
                          )}
                        </td>
                        <td className="py-4 px-6 space-y-0.5">
                          {info?.phoneNumber && <div className="text-xs text-gray-600">📞 {info.phoneNumber}</div>}
                          {info?.email && <div className="text-xs text-gray-500 font-mono">{info.email}</div>}
                          {!info?.phoneNumber && !info?.email && (
                            <span className="text-gray-400 italic text-xs">-</span>
                          )}
                        </td>
                        <td className="py-4 px-6">
                          {info?.preferredLanguage ? (
                            <span className="px-2.5 py-0.5 bg-gray-100 border border-gray-200 text-gray-700 rounded text-xs font-semibold uppercase">
                              {info.preferredLanguage}
                            </span>
                          ) : (
                            <span className="text-gray-400 italic text-xs">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </main>
  );
}
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { patientFormSchema, PatientFormData } from "./patient";
import LanguageToggle from "./LanguageToggle";
import { translations } from "./translations";
import { supabase } from "../supabase";

export default function PatientForm() {
  const [locale, setLocale] = useState<"en" | "th">("en");
  const [isAnimating, setIsAnimating] = useState(false);
  const [displayLocale, setDisplayLocale] = useState<"en" | "th">("en");
  
  const [sessionRecordId, setSessionRecordId] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const t = translations[displayLocale];

  const handleLanguageChange = (newLocale: "en" | "th") => {
    if (newLocale === locale) return;
    setIsAnimating(true);
    setLocale(newLocale);
    setTimeout(() => {
      setDisplayLocale(newLocale);
      setIsAnimating(false);
    }, 150);
  };

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<PatientFormData>({
    resolver: zodResolver(patientFormSchema),
  });

  const watchedFields = watch();
  
  // 1. สร้าง Record
  useEffect(() => {
    let isMounted = true;
    
    const createInitialRecord = async () => {
      const { data, error } = await supabase
        .from("patients")
        .insert([{ payload: { status: "filling", data: {} } }])
        .select();

      if (!error && data && data.length > 0 && isMounted) {
        setSessionRecordId(data[0].id);
      }
    };

    createInitialRecord();

    return () => {
      isMounted = false;
    };
  }, []);

  //  2. ดักจับการกรอกข้อมูล + จับเวลาถ้าไม่กรอกภายใน 5 นาทีเปลี่ยนเป็น Inactive
  useEffect(() => {
    if (!sessionRecordId || isSubmitted) return;

    // จังหวะที่ 1: ดักจับข้อมูลพิมพ์ส่งอัปเดตไป Supabase ตามปกติ
    const saveTimer = setTimeout(async () => {
      await supabase
        .from("patients")
        .update({
          payload: {
            status: "filling",
            data: watchedFields
          }
        })
        .eq("id", sessionRecordId);
    }, 500);

    // จังหวะที่ 2 ถ้าไม่มีการเคาะแป้นพิมพ์เพิ่มเลย ตัวนับเวลานี้จะทำงานสั่งดีดเป็น Inactive ทันที
    const FIVE_MINUTES = 5 * 60 * 1000;
    const idleTimer = setTimeout(async () => {
      await supabase
        .from("patients")
        .update({
          payload: {
            status: "inactive",
            data: watchedFields
          }
        })
        .eq("id", sessionRecordId);
    }, FIVE_MINUTES);

    // เคลียร์ตัวนับเวลาเก่าทิ้งทุกครั้งที่ผู้ใช้กรอกตัวหนังสือเพิ่ม นับ 5 นาทีใหม่ทุกครั้งที่ขยับ
    return () => {
      clearTimeout(saveTimer);
      clearTimeout(idleTimer);
    };
  }, [watchedFields, sessionRecordId, isSubmitted]);

  // 3. เมื่อกด Submit สำเร็จ
  const onSubmit = async (data: PatientFormData) => {
    if (sessionRecordId) {
      setIsSubmitted(true); 

      const { error } = await supabase
        .from("patients")
        .update({
          payload: {
            status: "submitted",
            data: data
          }
        })
        .eq("id", sessionRecordId);

      if (!error) {
        alert(displayLocale === "en" ? "Form submitted successfully!" : "ส่งแบบฟอร์มเรียบร้อยแล้ว!");
      }
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white p-6 md:p-10 rounded-xl shadow-lg border border-gray-200">
        
        <div className="flex justify-end mb-4">
          <LanguageToggle locale={locale} onChangeLanguage={handleLanguageChange} setIsAnimating={setIsAnimating} />
        </div>

        <div className={`transition-all duration-200 ease-in-out ${isAnimating ? "opacity-0 scale-[0.99] blur-[1px]" : "opacity-100 scale-100 blur-0"}`}>
          
          <div className="mb-8 border-b-2 border-gray-200 pb-5">
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">{t.title}</h1>
            <p className="text-sm font-semibold text-gray-600 mt-2">{t.subtitle}</p>
          </div>
          
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-sm font-bold text-gray-950 mb-1">
                  {t.firstName} {!watchedFields.firstName && <span className="text-red-600">*</span>}
                </label>
                <input
                  type="text"
                  disabled={isSubmitted}
                  {...register("firstName")}
                  className={`w-full border-2 rounded-md p-2.5 text-gray-950 font-normal focus:ring-2 focus:outline-none ${isSubmitted ? "bg-gray-100 border-gray-200" : "bg-white border-gray-300 focus:ring-blue-600 focus:border-blue-600"}`}
                />
                {errors.firstName && <p className="text-red-600 text-xs mt-1.5 font-bold">{errors.firstName.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-950 mb-1">{t.middleName}</label>
                <input
                  type="text"
                  disabled={isSubmitted}
                  {...register("middleName")}
                  className={`w-full border-2 rounded-md p-2.5 text-gray-950 font-normal focus:ring-2 focus:outline-none ${isSubmitted ? "bg-gray-100 border-gray-200" : "bg-white border-gray-300 focus:ring-blue-600 focus:border-blue-600"}`}
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-950 mb-1">
                  {t.lastName} {!watchedFields.lastName && <span className="text-red-600">*</span>}
                </label>
                <input
                  type="text"
                  disabled={isSubmitted}
                  {...register("lastName")}
                  className={`w-full border-2 rounded-md p-2.5 text-gray-950 font-normal focus:ring-2 focus:outline-none ${isSubmitted ? "bg-gray-100 border-gray-200" : "bg-white border-gray-300 focus:ring-blue-600 focus:border-blue-600"}`}
                />
                {errors.lastName && <p className="text-red-600 text-xs mt-1.5 font-bold">{errors.lastName.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-bold text-gray-950 mb-1">
                  {t.dob} {!watchedFields.dateOfBirth && <span className="text-red-600">*</span>}
                </label>
                <input
                  type="date"
                  disabled={isSubmitted}
                  {...register("dateOfBirth")}
                  className={`w-full border-2 rounded-md p-2.5 text-gray-950 font-normal focus:ring-2 focus:outline-none ${isSubmitted ? "bg-gray-100 border-gray-200" : "bg-white border-gray-300 focus:ring-blue-600 focus:border-blue-600"}`}
                />
                {errors.dateOfBirth && <p className="text-red-600 text-xs mt-1.5 font-bold">{errors.dateOfBirth.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-950 mb-1">
                  {t.gender} {!watchedFields.gender && <span className="text-red-600">*</span>}
                </label>
                <select
                  disabled={isSubmitted}
                  {...register("gender")}
                  className={`w-full border-2 rounded-md p-2.5 text-gray-950 font-normal focus:ring-2 focus:outline-none cursor-pointer ${isSubmitted ? "bg-gray-100 border-gray-200" : "bg-white border-gray-300 focus:ring-blue-600 focus:border-blue-600"}`}
                >
                  <option value="" className="text-gray-500">{t.selectGender}</option>
                  <option value="male">{t.male}</option>
                  <option value="female">{t.female}</option>
                  <option value="other">{t.other}</option>
                </select>
                {errors.gender && <p className="text-red-600 text-xs mt-1.5 font-bold">{errors.gender.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-bold text-gray-950 mb-1">
                  {t.phone} {!watchedFields.phoneNumber && <span className="text-red-600">*</span>}
                </label>
                <input
                  type="tel"
                  disabled={isSubmitted}
                  {...register("phoneNumber")}
                  placeholder="0812345678"
                  className={`w-full border-2 rounded-md p-2.5 text-gray-950 font-normal placeholder-gray-400 focus:ring-2 focus:outline-none ${isSubmitted ? "bg-gray-100 border-gray-200" : "bg-white border-gray-300 focus:ring-blue-600 focus:border-blue-600"}`}
                />
                {errors.phoneNumber && <p className="text-red-600 text-xs mt-1.5 font-bold">{errors.phoneNumber.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-950 mb-1">
                  {t.email} {!watchedFields.email && <span className="text-red-600">*</span>}
                </label>
                <input
                  type="email"
                  disabled={isSubmitted}
                  {...register("email")}
                  placeholder="example@email.com"
                  className={`w-full border-2 rounded-md p-2.5 text-gray-950 font-normal placeholder-gray-400 focus:ring-2 focus:outline-none ${isSubmitted ? "bg-gray-100 border-gray-200" : "bg-white border-gray-300 focus:ring-blue-600 focus:border-blue-600"}`}
                />
                {errors.email && <p className="text-red-600 text-xs mt-1.5 font-bold">{errors.email.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-950 mb-1">
                {t.address} {!watchedFields.address && <span className="text-red-600">*</span>}
              </label>
              <textarea
                rows={3}
                disabled={isSubmitted}
                {...register("address")}
                className={`w-full border-2 rounded-md p-2.5 text-gray-950 font-normal focus:ring-2 focus:outline-none ${isSubmitted ? "bg-gray-100 border-gray-200" : "bg-white border-gray-300 focus:ring-blue-600 focus:border-blue-600"}`}
              />
              {errors.address && <p className="text-red-600 text-xs mt-1.5 font-bold">{errors.address.message}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-sm font-bold text-gray-950 mb-1">
                  {t.lang} {!watchedFields.preferredLanguage && <span className="text-red-600">*</span>}
                </label>
                <input
                  type="text"
                  disabled={isSubmitted}
                  {...register("preferredLanguage")}
                  className={`w-full border-2 rounded-md p-2.5 text-gray-950 font-normal focus:ring-2 focus:outline-none ${isSubmitted ? "bg-gray-100 border-gray-200" : "bg-white border-gray-300 focus:ring-blue-600 focus:border-blue-600"}`}
                />
                {errors.preferredLanguage && <p className="text-red-600 text-xs mt-1.5 font-bold">{errors.preferredLanguage.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-950 mb-1">
                  {t.nationality} {!watchedFields.nationality && <span className="text-red-600">*</span>}
                </label>
                <input
                  type="text"
                  disabled={isSubmitted}
                  {...register("nationality")}
                  className={`w-full border-2 rounded-md p-2.5 text-gray-950 font-normal focus:ring-2 focus:outline-none ${isSubmitted ? "bg-gray-100 border-gray-200" : "bg-white border-gray-300 focus:ring-blue-600 focus:border-blue-600"}`}
                />
                {errors.nationality && <p className="text-red-600 text-xs mt-1.5 font-bold">{errors.nationality.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-950 mb-1">{t.religion}</label>
                <input
                  type="text"
                  disabled={isSubmitted}
                  {...register("religion")}
                  className={`w-full border-2 rounded-md p-2.5 text-gray-950 font-normal focus:ring-2 focus:outline-none ${isSubmitted ? "bg-gray-100 border-gray-200" : "bg-white border-gray-300 focus:ring-blue-600 focus:border-blue-600"}`}
                />
              </div>
            </div>

            <div className="bg-gray-50 p-5 rounded-xl border-2 border-gray-200 space-y-4">
              <h3 className="text-sm font-extrabold text-gray-900 uppercase tracking-wider">{t.emergencyTitle}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-gray-950 mb-1">{t.emergencyName}</label>
                  <input
                    type="text"
                    disabled={isSubmitted}
                    {...register("emergencyContactName")}
                    className={`w-full border-2 rounded-md p-2.5 text-gray-950 font-normal focus:ring-2 focus:outline-none ${isSubmitted ? "bg-gray-100 border-gray-200" : "bg-white border-gray-300 focus:ring-blue-600 focus:border-blue-600"}`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-950 mb-1">{t.emergencyRel}</label>
                  <input
                    type="text"
                    disabled={isSubmitted}
                    {...register("emergencyContactRelationship")}
                    className={`w-full border-2 rounded-md p-2.5 text-gray-950 font-normal focus:ring-2 focus:outline-none ${isSubmitted ? "bg-gray-100 border-gray-200" : "bg-white border-gray-300 focus:ring-blue-600 focus:border-blue-600"}`}
                  />
                </div>
              </div>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={isSubmitted}
                className={`w-full font-bold p-3.5 rounded-lg transition duration-200 text-base tracking-wide ${
                  isSubmitted 
                    ? "bg-green-500 text-white cursor-not-allowed shadow-none" 
                    : "bg-blue-600 text-white hover:bg-blue-700 active:bg-blue-800 shadow-md"
                }`}
              >
                {isSubmitted ? (displayLocale === "en" ? "✓ Submitted" : "✓ ส่งข้อมูลแล้ว") : t.submitBtn}
              </button>
            </div>

          </form>
        </div>

      </div>
    </main>
  );
}